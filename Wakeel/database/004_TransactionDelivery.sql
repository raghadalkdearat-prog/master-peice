SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF COL_LENGTH('dbo.Requests','DeliveredAt') IS NULL
BEGIN
    ALTER TABLE dbo.Requests ADD DeliveredAt datetime2(3) NULL,
        DeliveryProofId bigint NULL REFERENCES dbo.Attachments(Id),
        DeliveryNote nvarchar(2000) NULL, DeliveryObjection nvarchar(2000) NULL;
END;
IF COL_LENGTH('dbo.Notifications','MessageId') IS NULL
    ALTER TABLE dbo.Notifications ADD MessageId bigint NULL REFERENCES dbo.Messages(Id);
COMMIT;
