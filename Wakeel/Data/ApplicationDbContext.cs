using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;

namespace Wakeel.Data;

public partial class ApplicationDbContext : IdentityDbContext<ApplicationUser, IdentityRole, string>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<AgentService> AgentServices { get; set; }

    public virtual DbSet<Attachment> Attachments { get; set; }

    public virtual DbSet<AuditLog> AuditLogs { get; set; }

    public virtual DbSet<Buyer> Buyers { get; set; }

    public virtual DbSet<CatalogueService> CatalogueServices { get; set; }

    public virtual DbSet<Department> Departments { get; set; }

    public virtual DbSet<Message> Messages { get; set; }

    public virtual DbSet<MessageRead> MessageReads { get; set; }

    public virtual DbSet<Ministry> Ministries { get; set; }

    public virtual DbSet<Notification> Notifications { get; set; }

    public virtual DbSet<Offer> Offers { get; set; }

    public virtual DbSet<Payment> Payments { get; set; }

    public virtual DbSet<PaymentAttempt> PaymentAttempts { get; set; }

    public virtual DbSet<PaymentMethod> PaymentMethods { get; set; }

    public virtual DbSet<Province> Provinces { get; set; }

    public virtual DbSet<Request> Requests { get; set; }

    public virtual DbSet<Review> Reviews { get; set; }

    public virtual DbSet<ServiceCategory> ServiceCategories { get; set; }

    public virtual DbSet<ServiceGroup> ServiceGroups { get; set; }

    public virtual DbSet<SupportTicket> SupportTickets { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.UseCollation("Arabic_100_CI_AS");

        modelBuilder.Entity<AgentService>(entity =>
        {
            entity.HasKey(e => new { e.UserId, e.ServiceType });

            entity.HasIndex(e => new { e.ServiceType, e.UserId }, "IX_AgentServices_Type");

            entity.Property(e => e.UserId).HasMaxLength(128);
            entity.Property(e => e.ServiceType)
                .HasMaxLength(24)
                .IsUnicode(false);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_AgentServices_Created");
        });

        modelBuilder.Entity<Attachment>(entity =>
        {
            entity.HasIndex(e => new { e.MessageId, e.RequestId }, "IX_Attachments_Message");

            entity.HasIndex(e => new { e.RequestId, e.Purpose, e.SortOrder }, "IX_Attachments_RequestPurpose");

            entity.HasIndex(e => e.UploadedByUserId, "IX_Attachments_Uploader");

            entity.HasIndex(e => e.StoragePath, "UQ_Attachments_StoragePath").IsUnique();

            entity.Property(e => e.ContentType)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Attachments_Created");
            entity.Property(e => e.OriginalFileName).HasMaxLength(180);
            entity.Property(e => e.Purpose)
                .HasMaxLength(15)
                .IsUnicode(false);
            entity.Property(e => e.UploadedByUserId).HasMaxLength(128);

            entity.HasOne(d => d.Request).WithMany(p => p.Attachments)
                .HasForeignKey(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Attachments_Request");
            // SQL enforces the composite attachment/message FK. Its nullable principal
            // RequestId cannot be an EF alternate key (support messages have no request).
        });

        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasIndex(e => new { e.ActorUserId, e.CreatedAt }, "IX_AuditLogs_ActorCreated").IsDescending(false, true);

            entity.HasIndex(e => new { e.EntityName, e.RecordId, e.CreatedAt }, "IX_AuditLogs_EntityRecord").IsDescending(false, false, true);

            entity.Property(e => e.Action).HasMaxLength(80);
            entity.Property(e => e.ActorUserId).HasMaxLength(128);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_AuditLogs_Created");
            entity.Property(e => e.EntityName).HasMaxLength(60);
            entity.Property(e => e.Reason).HasMaxLength(1000);
            entity.Property(e => e.RecordId).HasMaxLength(128);
        });

        modelBuilder.Entity<Buyer>(entity =>
        {
            entity.HasIndex(e => new { e.RequestId, e.CreatedAt }, "IX_Buyers_RequestCreated").IsDescending(false, true);

            entity.HasIndex(e => e.RequestId, "UX_Buyers_PendingPerRequest")
                .IsUnique()
                .HasFilter("([Status]='Pending')");

            entity.Property(e => e.AgreedPrice).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.Area).HasMaxLength(100);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Buyers_Created");
            entity.Property(e => e.DecidedAt).HasPrecision(3);
            entity.Property(e => e.FullName).HasMaxLength(90);
            entity.Property(e => e.PhoneNumber).HasMaxLength(20);
            entity.Property(e => e.Status)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasDefaultValue("Pending", "DF_Buyers_Status");

            entity.HasOne(d => d.Request).WithMany(p => p.Buyers)
                .HasForeignKey(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Buyers_Request");
        });

        modelBuilder.Entity<CatalogueService>(entity =>
        {
            entity.HasIndex(e => e.GroupId, "IX_CatalogueServices_Group");

            entity.Property(e => e.Id)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.GroupId)
                .HasMaxLength(60)
                .IsUnicode(false);
            entity.Property(e => e.Name).HasMaxLength(250);
            entity.Property(e => e.SourceUrl).HasMaxLength(2000);

            entity.HasOne(d => d.Group).WithMany(p => p.CatalogueServices)
                .HasForeignKey(d => d.GroupId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_CatalogueServices_Group");
        });

        modelBuilder.Entity<Department>(entity =>
        {
            entity.HasIndex(e => e.GroupId, "IX_Departments_Group");

            entity.HasIndex(e => new { e.MinistryId, e.ProvinceId }, "IX_Departments_MinistryProvince");

            entity.HasIndex(e => e.ProvinceId, "IX_Departments_Province");

            entity.Property(e => e.Id)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.GroupId)
                .HasMaxLength(60)
                .IsUnicode(false);
            entity.Property(e => e.MinistryId)
                .HasMaxLength(60)
                .IsUnicode(false);
            entity.Property(e => e.Name).HasMaxLength(250);
            entity.Property(e => e.ProvinceId)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.Scope)
                .HasMaxLength(10)
                .IsUnicode(false);
            entity.Property(e => e.SourceUrl).HasMaxLength(2000);

            entity.HasOne(d => d.Group).WithMany(p => p.Departments)
                .HasForeignKey(d => d.GroupId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Departments_Group");

            entity.HasOne(d => d.Ministry).WithMany(p => p.Departments)
                .HasForeignKey(d => d.MinistryId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Departments_Ministry");

            entity.HasOne(d => d.Province).WithMany(p => p.Departments)
                .HasForeignKey(d => d.ProvinceId)
                .HasConstraintName("FK_Departments_Province");
        });

        modelBuilder.Entity<Message>(entity =>
        {
            entity.HasIndex(e => e.ReplyToMessageId, "IX_Messages_Reply");

            entity.HasIndex(e => new { e.RequestId, e.CreatedAt, e.Id }, "IX_Messages_RequestCreated")
                .IncludeProperties(e => new { e.SenderUserId, e.Kind, e.TimelineStage });

            entity.HasIndex(e => e.SenderUserId, "IX_Messages_Sender");

            entity.HasIndex(e => new { e.SupportTicketId, e.CreatedAt, e.Id }, "IX_Messages_TicketCreated");

            entity.HasIndex(e => new { e.Id, e.RequestId }, "UQ_Messages_IdRequest").IsUnique().HasFilter(null);

            entity.Property(e => e.Body).HasMaxLength(2000);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Messages_Created");
            entity.Property(e => e.Kind)
                .HasMaxLength(15)
                .IsUnicode(false);
            entity.Property(e => e.SenderUserId).HasMaxLength(128);
            entity.Property(e => e.TimelineStage)
                .HasMaxLength(15)
                .IsUnicode(false);

            entity.HasOne(d => d.ReplyToMessage).WithMany(p => p.InverseReplyToMessage)
                .HasForeignKey(d => d.ReplyToMessageId)
                .HasConstraintName("FK_Messages_Reply");

            entity.HasOne(d => d.Request).WithMany(p => p.Messages)
                .HasForeignKey(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Messages_Request");

            entity.HasOne(d => d.SupportTicket).WithMany(p => p.Messages)
                .HasForeignKey(d => d.SupportTicketId)
                .HasConstraintName("FK_Messages_Ticket");
        });

        modelBuilder.Entity<MessageRead>(entity =>
        {
            entity.HasKey(e => new { e.MessageId, e.UserId });

            entity.HasIndex(e => new { e.UserId, e.MessageId }, "IX_MessageReads_UserMessage");

            entity.Property(e => e.UserId).HasMaxLength(128);
            entity.Property(e => e.ReadAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_MessageReads_ReadAt");

            entity.HasOne(d => d.Message).WithMany(p => p.MessageReads)
                .HasForeignKey(d => d.MessageId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_MessageReads_Message");
        });

        modelBuilder.Entity<Ministry>(entity =>
        {
            entity.HasIndex(e => e.Name, "UQ_Ministries_Name").IsUnique();

            entity.Property(e => e.Id)
                .HasMaxLength(60)
                .IsUnicode(false);
            entity.Property(e => e.Name).HasMaxLength(200);
            entity.Property(e => e.SourceUrl).HasMaxLength(2000);
            entity.Property(e => e.WebsiteUrl).HasMaxLength(2000);
        });

        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasIndex(e => e.CreatedByUserId, "IX_Notifications_CreatedBy");

            entity.HasIndex(e => new { e.RecipientUserId, e.ReadAt, e.CreatedAt }, "IX_Notifications_Inbox").IsDescending(false, false, true);

            entity.HasIndex(e => e.RequestId, "IX_Notifications_Request");

            entity.HasIndex(e => e.SupportTicketId, "IX_Notifications_Ticket");

            entity.Property(e => e.Body).HasMaxLength(2000);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Notifications_Created");
            entity.Property(e => e.CreatedByUserId).HasMaxLength(128);
            entity.Property(e => e.ReadAt).HasPrecision(3);
            entity.Property(e => e.RecipientUserId).HasMaxLength(128);
            entity.Property(e => e.Title).HasMaxLength(120);
            entity.Property(e => e.Type)
                .HasMaxLength(12)
                .IsUnicode(false);

            entity.HasOne(d => d.Request).WithMany(p => p.Notifications)
                .HasForeignKey(d => d.RequestId)
                .HasConstraintName("FK_Notifications_Request");

            entity.HasOne(d => d.SupportTicket).WithMany(p => p.Notifications)
                .HasForeignKey(d => d.SupportTicketId)
                .HasConstraintName("FK_Notifications_Ticket");
        });

        modelBuilder.Entity<Offer>(entity =>
        {
            entity.HasIndex(e => new { e.AgentUserId, e.Status, e.CreatedAt }, "IX_Offers_AgentStatus").IsDescending(false, false, true)
                .IncludeProperties(e => new { e.RequestId, e.Price });

            entity.HasIndex(e => e.SessionAt, "IX_Offers_SessionAt").HasFilter("([SessionAt] IS NOT NULL)");

            entity.HasIndex(e => e.WorkProvinceId, "IX_Offers_WorkProvince");

            entity.HasAlternateKey(e => new { e.Id, e.RequestId }).HasName("UQ_Offers_IdRequest");

            entity.HasIndex(e => e.RequestId, "UX_Offers_AcceptedPerRequest")
                .IsUnique()
                .HasFilter("([Status]='Accepted')");

            entity.HasIndex(e => new { e.RequestId, e.AgentUserId }, "UX_Offers_PendingPerAgentRequest")
                .IsUnique()
                .HasFilter("([Status]='Pending')");

            entity.Property(e => e.AgentUserId).HasMaxLength(128);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Offers_Created");
            entity.Property(e => e.Notes).HasMaxLength(1500);
            entity.Property(e => e.Price).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.RowVersion)
                .IsRowVersion()
                .IsConcurrencyToken();
            entity.Property(e => e.SessionAt).HasPrecision(3);
            entity.Property(e => e.Status)
                .HasMaxLength(12)
                .IsUnicode(false)
                .HasDefaultValue("Pending", "DF_Offers_Status");
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Offers_Updated");
            entity.Property(e => e.WorkProvinceId)
                .HasMaxLength(20)
                .IsUnicode(false);

            entity.HasOne(d => d.Request).WithMany(p => p.Offers)
                .HasForeignKey(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Offers_Request");

            entity.HasOne(d => d.WorkProvince).WithMany(p => p.Offers)
                .HasForeignKey(d => d.WorkProvinceId)
                .HasConstraintName("FK_Offers_Province");
        });

        modelBuilder.Entity<Payment>(entity =>
        {
            entity.HasIndex(e => e.PaymentMethodId, "IX_Payments_Method");

            entity.HasIndex(e => e.RefundedByUserId, "IX_Payments_RefundedBy");

            entity.HasIndex(e => new { e.RequestId, e.CreatedAt }, "IX_Payments_Request").IsDescending(false, true);

            entity.HasIndex(e => e.SettledByUserId, "IX_Payments_SettledBy");

            entity.HasIndex(e => new { e.Status, e.EntitlementStatus, e.SettlementHold }, "IX_Payments_StatusEntitlement")
                .IncludeProperties(e => new { e.RequestId, e.AgentAmount, e.ServiceFee, e.PaidAt });

            entity.HasIndex(e => e.BillReference, "UQ_Payments_BillReference").IsUnique();

            entity.HasIndex(e => e.OfferId, "UQ_Payments_Offer").IsUnique();

            entity.HasIndex(e => e.ReceiptNumber, "UX_Payments_Receipt")
                .IsUnique()
                .HasFilter("([ReceiptNumber] IS NOT NULL)");

            entity.Property(e => e.AgentAmount).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.BillReference).HasMaxLength(80);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Payments_Created");
            entity.Property(e => e.Currency)
                .HasMaxLength(3)
                .IsUnicode(false)
                .IsFixedLength()
                .HasDefaultValue("JOD", "DF_Payments_Currency");
            entity.Property(e => e.EntitlementStatus)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValue("AwaitingPayment", "DF_Payments_Entitlement");
            entity.Property(e => e.MethodBrand)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.MethodHolderName).HasMaxLength(90);
            entity.Property(e => e.MethodLabel).HasMaxLength(100);
            entity.Property(e => e.MethodLastFour)
                .HasMaxLength(4)
                .IsUnicode(false)
                .IsFixedLength();
            entity.Property(e => e.MethodType)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.PaidAt).HasPrecision(3);
            entity.Property(e => e.ReceiptNumber).HasMaxLength(80);
            entity.Property(e => e.RefundReason).HasMaxLength(1000);
            entity.Property(e => e.RefundedAt).HasPrecision(3);
            entity.Property(e => e.RefundedByUserId).HasMaxLength(128);
            entity.Property(e => e.RowVersion)
                .IsRowVersion()
                .IsConcurrencyToken();
            entity.Property(e => e.ServiceFee).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.SettledAt).HasPrecision(3);
            entity.Property(e => e.SettledByUserId).HasMaxLength(128);
            entity.Property(e => e.Status)
                .HasMaxLength(12)
                .IsUnicode(false)
                .HasDefaultValue("Pending", "DF_Payments_Status");
            entity.Property(e => e.TotalAmount)
                .HasComputedColumnSql("(CONVERT([decimal](19,3),[AgentAmount]+[ServiceFee]+COALESCE([OfficialFees],0)))", true)
                .HasColumnType("decimal(19, 3)");
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Payments_Updated");

            entity.HasOne(d => d.PaymentMethod).WithMany(p => p.Payments)
                .HasForeignKey(d => d.PaymentMethodId)
                .HasConstraintName("FK_Payments_Method");

            entity.HasOne(d => d.Request).WithMany(p => p.Payments)
                .HasForeignKey(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Payments_Request");

            entity.HasOne(d => d.Offer).WithMany(p => p.Payments)
                .HasPrincipalKey(p => new { p.Id, p.RequestId })
                .HasForeignKey(d => new { d.OfferId, d.RequestId })
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Payments_OfferRequest");
        });

        modelBuilder.Entity<PaymentAttempt>(entity =>
        {
            entity.HasIndex(e => new { e.PaymentId, e.CreatedAt }, "IX_PaymentAttempts_PaymentCreated").IsDescending(false, true);

            entity.HasIndex(e => e.PaymentId, "UX_PaymentAttempts_Processing")
                .IsUnique()
                .HasFilter("([Status]='Processing')");

            entity.HasIndex(e => new { e.ProviderName, e.ProviderReference }, "UX_PaymentAttempts_ProviderReference")
                .IsUnique()
                .HasFilter("([ProviderReference] IS NOT NULL)");

            entity.Property(e => e.AgentAmount).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_PaymentAttempts_Created");
            entity.Property(e => e.FinishedAt).HasPrecision(3);
            entity.Property(e => e.MethodType)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.ProviderName).HasMaxLength(80);
            entity.Property(e => e.ProviderReference).HasMaxLength(180);
            entity.Property(e => e.ServiceFee).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.Status)
                .HasMaxLength(12)
                .IsUnicode(false);
            entity.Property(e => e.TotalAmount)
                .HasComputedColumnSql("(CONVERT([decimal](19,3),[AgentAmount]+[ServiceFee]+COALESCE([OfficialFees],0)))", true)
                .HasColumnType("decimal(19, 3)");

            entity.HasOne(d => d.Payment).WithMany(p => p.PaymentAttempts)
                .HasForeignKey(d => d.PaymentId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PaymentAttempts_Payment");
        });

        modelBuilder.Entity<PaymentMethod>(entity =>
        {
            entity.HasIndex(e => new { e.UserId, e.IsActive }, "IX_PaymentMethods_UserActive");

            entity.HasIndex(e => e.UserId, "UX_PaymentMethods_Default")
                .IsUnique()
                .HasFilter("([IsDefault]=(1) AND [IsActive]=(1))");

            entity.Property(e => e.Brand)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.CardholderName).HasMaxLength(90);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_PaymentMethods_Created");
            entity.Property(e => e.IsActive).HasDefaultValue(true, "DF_PaymentMethods_Active");
            entity.Property(e => e.LastFour)
                .HasMaxLength(4)
                .IsUnicode(false)
                .IsFixedLength();
            entity.Property(e => e.ProviderName).HasMaxLength(80);
            entity.Property(e => e.ProviderToken).HasMaxLength(450);
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_PaymentMethods_Updated");
            entity.Property(e => e.UserId).HasMaxLength(128);
        });

        modelBuilder.Entity<Province>(entity =>
        {
            entity.HasIndex(e => e.Name, "UQ_Provinces_Name").IsUnique();

            entity.Property(e => e.Id)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.Name).HasMaxLength(60);
        });

        modelBuilder.Entity<Request>(entity =>
        {
            entity.HasIndex(e => e.CatalogueServiceId, "IX_Requests_CatalogueService");

            entity.HasIndex(e => e.CategoryId, "IX_Requests_Category");

            entity.HasIndex(e => new { e.ClientUserId, e.Status, e.CreatedAt }, "IX_Requests_ClientStatus").IsDescending(false, false, true)
                .IncludeProperties(e => new { e.RequestNumber, e.ServiceType, e.Title, e.DeletedAt });

            entity.HasIndex(e => e.DepartmentId, "IX_Requests_Department");

            entity.HasIndex(e => e.ProvinceId, "IX_Requests_Province");

            entity.HasIndex(e => new { e.ServiceType, e.ProvinceId, e.Status, e.CreatedAt }, "IX_Requests_TypeProvinceStatus").IsDescending(false, false, false, true)
                .IncludeProperties(e => new { e.RequestNumber, e.Title, e.Visibility });

            entity.HasIndex(e => e.RequestNumber, "UQ_Requests_Number").IsUnique();

            entity.Property(e => e.AgentJoinedAt).HasPrecision(3);
            entity.Property(e => e.ApplicationUrl).HasMaxLength(2000);
            entity.Property(e => e.Area).HasMaxLength(160);
            entity.Property(e => e.AskingPrice).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.Budget).HasColumnType("decimal(19, 3)");
            entity.Property(e => e.CarMake).HasMaxLength(60);
            entity.Property(e => e.CarModel).HasMaxLength(60);
            entity.Property(e => e.CatalogueServiceId)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.ClientJoinedAt).HasPrecision(3);
            entity.Property(e => e.ClientUserId).HasMaxLength(128);
            entity.Property(e => e.CompletedAt).HasPrecision(3);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Requests_Created");
            entity.Property(e => e.DeletedAt).HasPrecision(3);
            entity.Property(e => e.DepartmentId)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.Description).HasMaxLength(3000);
            entity.Property(e => e.Fuel).HasMaxLength(30);
            entity.Property(e => e.ItemCondition).HasMaxLength(30);
            entity.Property(e => e.MeetingEndedAt).HasPrecision(3);
            entity.Property(e => e.MeetingStartedAt).HasPrecision(3);
            entity.Property(e => e.PreviousStatus)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.Priority)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasDefaultValue("Normal", "DF_Requests_Priority");
            entity.Property(e => e.PropertyKind).HasMaxLength(30);
            entity.Property(e => e.PropertySize).HasColumnType("decimal(19, 2)");
            entity.Property(e => e.ProvinceId)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.RequestNumber).HasMaxLength(40);
            entity.Property(e => e.RowVersion)
                .IsRowVersion()
                .IsConcurrencyToken();
            entity.Property(e => e.SaleStage)
                .HasMaxLength(15)
                .IsUnicode(false);
            entity.Property(e => e.ServiceType)
                .HasMaxLength(24)
                .IsUnicode(false);
            entity.Property(e => e.SessionReminderSentAt).HasPrecision(3);
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValue("Draft", "DF_Requests_Status");
            entity.Property(e => e.Title).HasMaxLength(250);
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Requests_Updated");
            entity.Property(e => e.Visibility)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasDefaultValue("Visible", "DF_Requests_Visibility");

            entity.HasOne(d => d.CatalogueService).WithMany(p => p.Requests)
                .HasForeignKey(d => d.CatalogueServiceId)
                .HasConstraintName("FK_Requests_CatalogueService");

            entity.HasOne(d => d.Category).WithMany(p => p.Requests)
                .HasForeignKey(d => d.CategoryId)
                .HasConstraintName("FK_Requests_Category");

            entity.HasOne(d => d.Department).WithMany(p => p.Requests)
                .HasForeignKey(d => d.DepartmentId)
                .HasConstraintName("FK_Requests_Department");

            entity.HasOne(d => d.Province).WithMany(p => p.Requests)
                .HasForeignKey(d => d.ProvinceId)
                .HasConstraintName("FK_Requests_Province");
        });

        modelBuilder.Entity<Review>(entity =>
        {
            entity.HasIndex(e => new { e.Rating, e.CreatedAt }, "IX_Reviews_RatingCreated").IsDescending(false, true);

            entity.HasIndex(e => e.RequestId, "UQ_Reviews_Request").IsUnique();

            entity.Property(e => e.Comment).HasMaxLength(1000);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Reviews_Created");
            entity.Property(e => e.Title).HasMaxLength(90);
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Reviews_Updated");
            entity.Property(e => e.Visibility)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasDefaultValue("Visible", "DF_Reviews_Visibility");

            entity.HasOne(d => d.Request).WithOne(p => p.Review)
                .HasForeignKey<Review>(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Reviews_Request");
        });

        modelBuilder.Entity<ServiceCategory>(entity =>
        {
            entity.HasIndex(e => new { e.Status, e.SortOrder }, "IX_ServiceCategories_StatusOrder");

            entity.HasIndex(e => e.Name, "UQ_ServiceCategories_Name").IsUnique();

            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_ServiceCategories_Created");
            entity.Property(e => e.Name).HasMaxLength(80);
            entity.Property(e => e.Status)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasDefaultValue("Active", "DF_ServiceCategories_Status");
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_ServiceCategories_Updated");
        });

        modelBuilder.Entity<ServiceGroup>(entity =>
        {
            entity.Property(e => e.Id)
                .HasMaxLength(60)
                .IsUnicode(false);
        });

        modelBuilder.Entity<SupportTicket>(entity =>
        {
            entity.HasIndex(e => new { e.OwnerUserId, e.Status, e.CreatedAt }, "IX_SupportTickets_OwnerStatus").IsDescending(false, false, true);

            entity.HasIndex(e => e.RequestId, "IX_SupportTickets_Request");

            entity.HasIndex(e => new { e.Status, e.Priority, e.UpdatedAt }, "IX_SupportTickets_StatusPriority").IsDescending(false, false, true);

            entity.HasIndex(e => e.TicketNumber, "UQ_SupportTickets_Number").IsUnique();

            entity.Property(e => e.Category)
                .HasMaxLength(12)
                .IsUnicode(false);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_SupportTickets_Created");
            entity.Property(e => e.Description).HasMaxLength(2000);
            entity.Property(e => e.OwnerUserId).HasMaxLength(128);
            entity.Property(e => e.Priority)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasDefaultValue("Normal", "DF_SupportTickets_Priority");
            entity.Property(e => e.ReasonCode)
                .HasMaxLength(30)
                .IsUnicode(false);
            entity.Property(e => e.RowVersion)
                .IsRowVersion()
                .IsConcurrencyToken();
            entity.Property(e => e.Status)
                .HasMaxLength(15)
                .IsUnicode(false)
                .HasDefaultValue("Open", "DF_SupportTickets_Status");
            entity.Property(e => e.Subject).HasMaxLength(120);
            entity.Property(e => e.TicketNumber).HasMaxLength(40);
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_SupportTickets_Updated");

            entity.HasOne(d => d.Request).WithMany(p => p.SupportTickets)
                .HasForeignKey(d => d.RequestId)
                .HasConstraintName("FK_SupportTickets_Request");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
