USE [WakeelDb];
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF COL_LENGTH('dbo.PaymentAttempts','MessageId') IS NULL
    ALTER TABLE dbo.PaymentAttempts ADD MessageId nvarchar(250) NULL;
IF COL_LENGTH('dbo.PaymentAttempts','InstructionId') IS NULL
    ALTER TABLE dbo.PaymentAttempts ADD InstructionId nvarchar(250) NULL;
ALTER TABLE dbo.PaymentAttempts DROP CONSTRAINT CK_PaymentAttempts_Method;
ALTER TABLE dbo.PaymentAttempts WITH CHECK ADD CONSTRAINT CK_PaymentAttempts_Method
    CHECK (MethodType IN ('CliQ','Card','Bill','Efawateercom','OrangeMoney'));
ALTER TABLE dbo.Payments DROP CONSTRAINT CK_Payments_Method;
ALTER TABLE dbo.Payments WITH CHECK ADD CONSTRAINT CK_Payments_Method
    CHECK (MethodType IS NULL OR MethodType IN ('CliQ','Card','Bill','Efawateercom','OrangeMoney','Legacy'));
-- ProviderName is not an enum in the existing mapping. Preserve the provider/reference constraint.
COMMIT;