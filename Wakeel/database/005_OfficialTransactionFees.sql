-- Run against WakeelDb before starting the updated app.
-- NULL keeps historical amounts intact where no breakdown was recorded.
SET XACT_ABORT ON;
SET QUOTED_IDENTIFIER ON;
BEGIN TRANSACTION;

IF COL_LENGTH('dbo.Offers', 'OfficialFees') IS NULL
    ALTER TABLE dbo.Offers ADD OfficialFees decimal(19,3) NULL;

IF COL_LENGTH('dbo.Payments', 'OfficialFees') IS NULL
    ALTER TABLE dbo.Payments ADD OfficialFees decimal(19,3) NULL;

IF COL_LENGTH('dbo.PaymentAttempts', 'OfficialFees') IS NULL
    ALTER TABLE dbo.PaymentAttempts ADD OfficialFees decimal(19,3) NULL;

IF EXISTS (SELECT 1 FROM sys.computed_columns WHERE object_id = OBJECT_ID('dbo.Payments')
           AND name = 'TotalAmount' AND definition NOT LIKE '%COALESCE%')
BEGIN
    ALTER TABLE dbo.Payments DROP COLUMN TotalAmount;
    ALTER TABLE dbo.Payments ALTER COLUMN OfficialFees decimal(19,3) NULL;
    EXEC(N'ALTER TABLE dbo.Payments ADD TotalAmount AS
        (CONVERT(decimal(19,3), AgentAmount + ServiceFee + COALESCE(OfficialFees, 0))) PERSISTED');
END;

IF EXISTS (SELECT 1 FROM sys.computed_columns WHERE object_id = OBJECT_ID('dbo.PaymentAttempts')
           AND name = 'TotalAmount' AND definition NOT LIKE '%COALESCE%')
BEGIN
    ALTER TABLE dbo.PaymentAttempts DROP COLUMN TotalAmount;
    ALTER TABLE dbo.PaymentAttempts ALTER COLUMN OfficialFees decimal(19,3) NULL;
    EXEC(N'ALTER TABLE dbo.PaymentAttempts ADD TotalAmount AS
        (CONVERT(decimal(19,3), AgentAmount + ServiceFee + COALESCE(OfficialFees, 0))) PERSISTED');
END;

ALTER TABLE dbo.Offers ALTER COLUMN OfficialFees decimal(19,3) NULL;

COMMIT TRANSACTION;
