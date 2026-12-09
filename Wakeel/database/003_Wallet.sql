USE WakeelDb;
GO
SET XACT_ABORT ON;
GO

IF OBJECT_ID('dbo.Wallets') IS NULL
CREATE TABLE dbo.Wallets (
    UserId     nvarchar(128) NOT NULL PRIMARY KEY
               CONSTRAINT FK_Wallets_User REFERENCES dbo.AspNetUsers(Id),
    Balance    decimal(10,3) NOT NULL CONSTRAINT DF_Wallets_Balance DEFAULT 0
               CONSTRAINT CK_Wallets_Balance CHECK (Balance >= 0),
    CreatedAt  datetime2 NOT NULL CONSTRAINT DF_Wallets_Created DEFAULT SYSUTCDATETIME(),
    UpdatedAt  datetime2 NOT NULL CONSTRAINT DF_Wallets_Updated DEFAULT SYSUTCDATETIME(),
    RowVersion rowversion NOT NULL
);
GO

IF OBJECT_ID('dbo.WalletTopUps') IS NULL
CREATE TABLE dbo.WalletTopUps (
    Id                int IDENTITY(1,1) PRIMARY KEY,
    UserId            nvarchar(128) NOT NULL
                      CONSTRAINT FK_TopUps_User REFERENCES dbo.AspNetUsers(Id),
    Amount            decimal(10,3) NOT NULL CONSTRAINT CK_TopUps_Amount CHECK (Amount > 0),
    Status            varchar(20)  NOT NULL CONSTRAINT DF_TopUps_Status DEFAULT 'Processing'
                      CONSTRAINT CK_TopUps_Status CHECK (Status IN ('Processing','Paid','Failed','Cancelled','Expired')),
    ProviderName      varchar(30)  NOT NULL
                      CONSTRAINT CK_TopUps_Provider CHECK (ProviderName IN ('Simulated','CliQ')),
    MerchantReference nvarchar(100) NOT NULL,
    ProviderMessageId nvarchar(100) NULL,
    CreatedAt         datetime2 NOT NULL CONSTRAINT DF_TopUps_Created DEFAULT SYSUTCDATETIME(),
    ExpiresAt         datetime2 NOT NULL,
    CompletedAt       datetime2 NULL,
    RowVersion        rowversion NOT NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='UX_TopUps_Ref')
    CREATE UNIQUE INDEX UX_TopUps_Ref ON dbo.WalletTopUps(MerchantReference);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='IX_TopUps_User')
    CREATE INDEX IX_TopUps_User ON dbo.WalletTopUps(UserId, CreatedAt DESC);
GO

IF OBJECT_ID('dbo.WalletTransactions') IS NULL
CREATE TABLE dbo.WalletTransactions (
    Id           bigint IDENTITY(1,1) PRIMARY KEY,
    UserId       nvarchar(128) NOT NULL
                 CONSTRAINT FK_WalletTx_User REFERENCES dbo.AspNetUsers(Id),
    Type         varchar(30) NOT NULL
                 CONSTRAINT CK_WalletTx_Type CHECK (Type IN ('TopUp','FreeInquiry','InquiryCharge','RequestDraftCharge')),
    Amount       decimal(10,3) NOT NULL,
    BalanceAfter decimal(10,3) NOT NULL,
    Reference    nvarchar(100) NOT NULL,
    CreatedAt    datetime2 NOT NULL CONSTRAINT DF_WalletTx_Created DEFAULT SYSUTCDATETIME()
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='UX_WalletTx_Ref')
    CREATE UNIQUE INDEX UX_WalletTx_Ref ON dbo.WalletTransactions(Reference);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='IX_WalletTx_UserDate')
    CREATE INDEX IX_WalletTx_UserDate ON dbo.WalletTransactions(UserId, Type, CreatedAt DESC);
GO

CREATE OR ALTER PROCEDURE dbo.CreateWalletTopUp
    @UserId nvarchar(128), @Amount decimal(10,3),
    @ProviderName varchar(30), @ExpiresMinutes int = 30
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Ref nvarchar(100) = N'TOP-' + REPLACE(CONVERT(nvarchar(36), NEWID()), '-', '');
    INSERT dbo.WalletTopUps (UserId, Amount, ProviderName, MerchantReference, ExpiresAt)
    VALUES (@UserId, @Amount, @ProviderName, @Ref, DATEADD(MINUTE, @ExpiresMinutes, SYSUTCDATETIME()));
    SELECT Id, MerchantReference, Amount, Status, ExpiresAt FROM dbo.WalletTopUps WHERE MerchantReference = @Ref;
END
GO

CREATE OR ALTER PROCEDURE dbo.CompleteWalletTopUp @MerchantReference nvarchar(100)
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Id int, @UserId nvarchar(128), @Amount decimal(10,3), @Status varchar(20), @Bal decimal(10,3);

    BEGIN TRAN;
    SELECT @Id = Id, @UserId = UserId, @Amount = Amount, @Status = Status
    FROM dbo.WalletTopUps WITH (UPDLOCK, HOLDLOCK) WHERE MerchantReference = @MerchantReference;

    IF @Id IS NULL
    BEGIN ROLLBACK; SELECT CAST(0 AS bit) AS Success, 'NOT_FOUND' AS Code, CAST(NULL AS decimal(10,3)) AS Balance; RETURN; END

    IF @Status = 'Paid'
    BEGIN
        SELECT @Bal = Balance FROM dbo.Wallets WHERE UserId = @UserId;
        COMMIT; SELECT CAST(1 AS bit), 'ALREADY_PAID', @Bal; RETURN;
    END

    IF @Status IN ('Failed','Cancelled')
    BEGIN ROLLBACK; SELECT CAST(0 AS bit), 'INVALID_STATE', CAST(NULL AS decimal(10,3)); RETURN; END

    UPDATE dbo.WalletTopUps SET Status = 'Paid', CompletedAt = SYSUTCDATETIME() WHERE Id = @Id;

    IF NOT EXISTS (SELECT 1 FROM dbo.Wallets WITH (UPDLOCK, HOLDLOCK) WHERE UserId = @UserId)
        INSERT dbo.Wallets (UserId) VALUES (@UserId);

    UPDATE dbo.Wallets SET Balance = Balance + @Amount, UpdatedAt = SYSUTCDATETIME() WHERE UserId = @UserId;
    SELECT @Bal = Balance FROM dbo.Wallets WHERE UserId = @UserId;

    INSERT dbo.WalletTransactions (UserId, Type, Amount, BalanceAfter, Reference)
    VALUES (@UserId, 'TopUp', @Amount, @Bal, @MerchantReference);

    COMMIT;
    SELECT CAST(1 AS bit), 'OK', @Bal;
END
GO

CREATE OR ALTER PROCEDURE dbo.FailWalletTopUp @MerchantReference nvarchar(100), @NewStatus varchar(20) = 'Failed'
AS
BEGIN
    SET NOCOUNT ON;
    IF @NewStatus NOT IN ('Failed','Cancelled') THROW 50001, 'Invalid status', 1;
    UPDATE dbo.WalletTopUps SET Status = @NewStatus, CompletedAt = SYSUTCDATETIME()
    WHERE MerchantReference = @MerchantReference AND Status = 'Processing';
    SELECT @@ROWCOUNT AS Updated;
END
GO

CREATE OR ALTER PROCEDURE dbo.ExpireWalletTopUps
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.WalletTopUps SET Status = 'Expired'
    WHERE Status = 'Processing' AND ExpiresAt < SYSUTCDATETIME();
    SELECT @@ROWCOUNT AS Expired;
END
GO

CREATE OR ALTER PROCEDURE dbo.GetAssistantQuota @UserId nvarchar(128), @FreePerDay int = 3
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @DayStartUtc datetime2 =
        DATEADD(HOUR, -3, CAST(CAST(DATEADD(HOUR, 3, SYSUTCDATETIME()) AS date) AS datetime2));
    DECLARE @Used int = (SELECT COUNT(*) FROM dbo.WalletTransactions
                         WHERE UserId = @UserId AND Type = 'FreeInquiry' AND CreatedAt >= @DayStartUtc);
    SELECT ISNULL((SELECT Balance FROM dbo.Wallets WHERE UserId = @UserId), 0) AS Balance,
           CASE WHEN @Used >= @FreePerDay THEN 0 ELSE @FreePerDay - @Used END AS FreeRemaining;
END
GO

CREATE OR ALTER PROCEDURE dbo.ChargeAssistantUse
    @UserId nvarchar(128),
    @Kind varchar(10),
    @Reference nvarchar(100),
    @InquiryPrice decimal(10,3) = 0.250,
    @DraftPrice   decimal(10,3) = 1.000,
    @FreePerDay   int = 3
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    IF @Kind NOT IN ('Inquiry','Draft') THROW 50002, 'Invalid kind', 1;

    DECLARE @Bal decimal(10,3), @Used int, @Price decimal(10,3), @Type varchar(30);
    DECLARE @DayStartUtc datetime2 =
        DATEADD(HOUR, -3, CAST(CAST(DATEADD(HOUR, 3, SYSUTCDATETIME()) AS date) AS datetime2));

    BEGIN TRAN;

    IF NOT EXISTS (SELECT 1 FROM dbo.Wallets WITH (UPDLOCK, HOLDLOCK) WHERE UserId = @UserId)
        INSERT dbo.Wallets (UserId) VALUES (@UserId);

    SELECT @Bal = Balance FROM dbo.Wallets WITH (UPDLOCK, HOLDLOCK) WHERE UserId = @UserId;

    IF EXISTS (SELECT 1 FROM dbo.WalletTransactions WHERE Reference = @Reference)
    BEGIN COMMIT; SELECT CAST(1 AS bit) AS Success, 'DUPLICATE' AS Code, CAST(0 AS decimal(10,3)) AS Charged, @Bal AS Balance; RETURN; END

    IF @Kind = 'Inquiry'
    BEGIN
        SELECT @Used = COUNT(*) FROM dbo.WalletTransactions
        WHERE UserId = @UserId AND Type = 'FreeInquiry' AND CreatedAt >= @DayStartUtc;
        IF @Used < @FreePerDay BEGIN SET @Type = 'FreeInquiry'; SET @Price = 0; END
        ELSE BEGIN SET @Type = 'InquiryCharge'; SET @Price = @InquiryPrice; END
    END
    ELSE BEGIN SET @Type = 'RequestDraftCharge'; SET @Price = @DraftPrice; END

    IF @Price > @Bal
    BEGIN ROLLBACK; SELECT CAST(0 AS bit), 'INSUFFICIENT', CAST(0 AS decimal(10,3)), @Bal; RETURN; END

    IF @Price > 0
    BEGIN
        UPDATE dbo.Wallets SET Balance = Balance - @Price, UpdatedAt = SYSUTCDATETIME() WHERE UserId = @UserId;
        SET @Bal = @Bal - @Price;
    END

    INSERT dbo.WalletTransactions (UserId, Type, Amount, BalanceAfter, Reference)
    VALUES (@UserId, @Type, -@Price, @Bal, @Reference);

    COMMIT;
    SELECT CAST(1 AS bit), 'OK', @Price, @Bal;
END
GO
