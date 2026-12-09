SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF OBJECT_ID(N'dbo.OfferProvinces', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.OfferProvinces (
        OfferId bigint NOT NULL REFERENCES dbo.Offers(Id),
        ProvinceId varchar(20) NOT NULL REFERENCES dbo.Provinces(Id),
        CONSTRAINT PK_OfferProvinces PRIMARY KEY (OfferId, ProvinceId)
    );
    INSERT dbo.OfferProvinces (OfferId, ProvinceId)
        SELECT Id, WorkProvinceId FROM dbo.Offers WHERE WorkProvinceId IS NOT NULL;
END;
COMMIT;
