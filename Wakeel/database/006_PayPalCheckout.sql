SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF COL_LENGTH('dbo.PaymentAttempts','ProviderAmount') IS NULL
    ALTER TABLE dbo.PaymentAttempts ADD ProviderAmount decimal(19,2) NULL;
IF COL_LENGTH('dbo.PaymentAttempts','ProviderRefundReference') IS NULL
    ALTER TABLE dbo.PaymentAttempts ADD ProviderRefundReference nvarchar(180) NULL;

ALTER TABLE dbo.PaymentAttempts DROP CONSTRAINT IF EXISTS CK_PaymentAttempts_ProviderName, CK_PaymentAttempts_Method;
ALTER TABLE dbo.PaymentAttempts WITH CHECK ADD
    CONSTRAINT CK_PaymentAttempts_ProviderName CHECK (ProviderName IS NULL OR ProviderName IN ('Simulated','CliQ','PayPal')),
    CONSTRAINT CK_PaymentAttempts_Method CHECK (MethodType IN ('CliQ','Card','Bill','Efawateercom','OrangeMoney','PayPal'));
ALTER TABLE dbo.Payments DROP CONSTRAINT IF EXISTS CK_Payments_Method;
ALTER TABLE dbo.Payments WITH CHECK ADD
    CONSTRAINT CK_Payments_Method CHECK (MethodType IS NULL OR MethodType IN ('CliQ','Card','Bill','Efawateercom','OrangeMoney','Legacy','PayPal'));

COMMIT;
