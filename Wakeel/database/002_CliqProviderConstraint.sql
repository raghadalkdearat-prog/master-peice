USE [WakeelDb];
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF OBJECT_ID(N'dbo.CK_PaymentAttempts_ProviderName', N'C') IS NULL
    ALTER TABLE dbo.PaymentAttempts WITH CHECK ADD CONSTRAINT CK_PaymentAttempts_ProviderName
        CHECK (ProviderName IS NULL OR ProviderName IN ('Simulated','CliQ'));
ALTER TABLE dbo.PaymentAttempts DROP CONSTRAINT CK_PaymentAttempts_Method;
ALTER TABLE dbo.PaymentAttempts WITH CHECK ADD CONSTRAINT CK_PaymentAttempts_Method
    CHECK (MethodType IN ('CliQ','Card','Bill','Efawateercom'));
ALTER TABLE dbo.Payments DROP CONSTRAINT CK_Payments_Method;
ALTER TABLE dbo.Payments WITH CHECK ADD CONSTRAINT CK_Payments_Method
    CHECK (MethodType IS NULL OR MethodType IN ('CliQ','Card','Bill','Efawateercom','Legacy'));
COMMIT;