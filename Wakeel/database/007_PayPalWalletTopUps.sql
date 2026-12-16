SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET QUOTED_IDENTIFIER ON;
SET NUMERIC_ROUNDABORT OFF;
BEGIN TRANSACTION;

IF COL_LENGTH('dbo.WalletTopUps','ProviderAmount') IS NULL
    ALTER TABLE dbo.WalletTopUps ADD ProviderAmount decimal(19,2) NULL;
IF COL_LENGTH('dbo.WalletTopUps','CaptureStartedAt') IS NULL
    ALTER TABLE dbo.WalletTopUps ADD CaptureStartedAt datetime2 NULL;
IF COL_LENGTH('dbo.WalletTopUps','ProviderCaptureId') IS NULL
    ALTER TABLE dbo.WalletTopUps ADD ProviderCaptureId nvarchar(100) NULL;

ALTER TABLE dbo.WalletTopUps DROP CONSTRAINT IF EXISTS CK_TopUps_Provider;
ALTER TABLE dbo.WalletTopUps WITH CHECK ADD CONSTRAINT CK_TopUps_Provider
    CHECK (ProviderName IN ('Simulated','CliQ','PayPal'));
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.WalletTopUps') AND name='UX_TopUps_PayPalProcessing')
    CREATE UNIQUE INDEX UX_TopUps_PayPalProcessing ON dbo.WalletTopUps(UserId)
        WHERE ProviderName='PayPal' AND Status='Processing';
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.WalletTopUps') AND name='UX_TopUps_PayPalOrder')
    CREATE UNIQUE INDEX UX_TopUps_PayPalOrder ON dbo.WalletTopUps(ProviderMessageId)
        WHERE ProviderName='PayPal' AND ProviderMessageId IS NOT NULL;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.WalletTopUps') AND name='UX_TopUps_PayPalCapture')
    EXEC(N'CREATE UNIQUE INDEX UX_TopUps_PayPalCapture ON dbo.WalletTopUps(ProviderCaptureId)
        WHERE ProviderName=''PayPal'' AND ProviderCaptureId IS NOT NULL;');

EXEC(N'CREATE OR ALTER PROCEDURE dbo.ExpireWalletTopUps AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.WalletTopUps SET Status=''Expired''
    WHERE Status=''Processing'' AND ExpiresAt<SYSUTCDATETIME() AND CaptureStartedAt IS NULL;
    SELECT @@ROWCOUNT AS Expired;
END');

-- Older sqlcmd installs saved these procedures with QUOTED_IDENTIFIER OFF.
-- Recompile their existing definitions under the settings required by the filtered indexes.
DECLARE @definition nvarchar(max);
DECLARE wallet_procs CURSOR LOCAL FAST_FORWARD FOR
    SELECT definition FROM sys.sql_modules
    WHERE object_id IN (OBJECT_ID('dbo.CreateWalletTopUp'),OBJECT_ID('dbo.CompleteWalletTopUp'),OBJECT_ID('dbo.FailWalletTopUp'))
      AND (uses_quoted_identifier=0 OR uses_ansi_nulls=0);
OPEN wallet_procs;
FETCH NEXT FROM wallet_procs INTO @definition;
WHILE @@FETCH_STATUS=0
BEGIN
    DECLARE @header int=CHARINDEX('PROCEDURE',UPPER(@definition));
    IF @header=0 THROW 50006, 'Could not refresh a wallet procedure.', 1;
    SET @definition='ALTER '+SUBSTRING(@definition,@header,LEN(@definition));
    EXEC sys.sp_executesql @definition;
    FETCH NEXT FROM wallet_procs INTO @definition;
END;
CLOSE wallet_procs;
DEALLOCATE wallet_procs;

COMMIT;
