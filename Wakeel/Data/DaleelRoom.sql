SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF COL_LENGTH('dbo.Requests','MeetingRoomId') IS NULL
    ALTER TABLE dbo.Requests ADD MeetingRoomId uniqueidentifier NULL;
EXEC(N'UPDATE r SET MeetingRoomId=NEWID() FROM dbo.Requests r WHERE r.ServiceType=''Daleel'' AND r.MeetingRoomId IS NULL AND EXISTS(SELECT 1 FROM dbo.Offers o WHERE o.RequestId=r.Id AND o.Status=''Accepted'')');
COMMIT;
