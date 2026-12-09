using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;

namespace Wakeel.Data;

public partial class ApplicationDbContext
{
    public DbSet<Wallet> Wallets => Set<Wallet>();
    public DbSet<WalletTransaction> WalletTransactions => Set<WalletTransaction>();
    public DbSet<WalletTopUp> WalletTopUps => Set<WalletTopUp>();

    // Use only the indexes declared by the existing SQL Server schema.
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);
        configurationBuilder.Conventions.Remove(typeof(Microsoft.EntityFrameworkCore.Metadata.Conventions.ForeignKeyIndexConvention));
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Wallet>().ToTable("Wallets").HasOne<ApplicationUser>().WithOne().HasForeignKey<Wallet>(w=>w.UserId).OnDelete(DeleteBehavior.NoAction);
        modelBuilder.Entity<WalletTransaction>().ToTable("WalletTransactions").HasOne<ApplicationUser>().WithMany().HasForeignKey(w=>w.UserId).OnDelete(DeleteBehavior.NoAction);
        modelBuilder.Entity<WalletTopUp>().ToTable("WalletTopUps").HasOne<ApplicationUser>().WithMany().HasForeignKey(w=>w.UserId).OnDelete(DeleteBehavior.NoAction);
        modelBuilder.Entity<OfferProvince>(entity =>
        {
            entity.ToTable("OfferProvinces");
            entity.HasKey(p => new { p.OfferId, p.ProvinceId });
            entity.Property(p => p.ProvinceId).HasMaxLength(20).IsUnicode(false);
            entity.HasOne<Offer>().WithMany().HasForeignKey(p => p.OfferId).OnDelete(DeleteBehavior.NoAction);
            entity.HasOne<Province>().WithMany().HasForeignKey(p => p.ProvinceId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.Property(x => x.Id).HasMaxLength(128).IsRequired();
            entity.Property(x => x.UserName).HasMaxLength(256).IsRequired();
            entity.Property(x => x.NormalizedUserName).HasMaxLength(256).IsRequired();
            entity.Property(x => x.Email).HasMaxLength(256).IsRequired();
            entity.Property(x => x.NormalizedEmail).HasMaxLength(256).IsRequired();
            entity.Property(x => x.EmailConfirmed).HasDefaultValue(false, "DF_AspNetUsers_EmailConfirmed");
            entity.Property(x => x.PhoneNumber).HasMaxLength(20);
            entity.Property(x => x.PhoneNumberConfirmed).HasDefaultValue(false, "DF_AspNetUsers_PhoneConfirmed");
            entity.Property(x => x.TwoFactorEnabled).HasDefaultValue(false, "DF_AspNetUsers_TwoFactor");
            entity.Property(x => x.LockoutEnabled).HasDefaultValue(true, "DF_AspNetUsers_Lockout");
            entity.Property(x => x.AccessFailedCount).HasDefaultValueSql("((0))", "DF_AspNetUsers_AccessFailed");
            entity.Property(x => x.FullName).HasMaxLength(90).IsRequired();
            entity.Property(x => x.AccountType).HasMaxLength(10).IsUnicode(false).IsRequired();
            entity.Property(x => x.AccountStatus).HasMaxLength(12).IsUnicode(false).IsRequired().HasDefaultValueSql("('Active')", "DF_AspNetUsers_Status");
            entity.Property(x => x.ProvinceId).HasMaxLength(20).IsUnicode(false);
            entity.Property(x => x.Bio).HasMaxLength(500);
            entity.Property(x => x.ProfileImagePath).HasMaxLength(450);
            entity.Property(x => x.AgentApprovalStatus).HasMaxLength(12).IsUnicode(false);
            entity.Property(x => x.TermsAcceptedAt).HasPrecision(3);
            entity.Property(x => x.NotifyOffers).HasDefaultValue(true, "DF_AspNetUsers_NotifyOffers");
            entity.Property(x => x.NotifyRequests).HasDefaultValue(true, "DF_AspNetUsers_NotifyRequests");
            entity.Property(x => x.NotifyPayments).HasDefaultValue(true, "DF_AspNetUsers_NotifyPayments");
            entity.Property(x => x.NotifySupport).HasDefaultValue(true, "DF_AspNetUsers_NotifySupport");
            entity.Property(x => x.CreatedAt).HasPrecision(3).HasDefaultValueSql("(sysutcdatetime())", "DF_AspNetUsers_CreatedAt");
            entity.Property(x => x.UpdatedAt).HasPrecision(3).HasDefaultValueSql("(sysutcdatetime())", "DF_AspNetUsers_UpdatedAt");
            entity.HasIndex(x => x.NormalizedEmail).HasDatabaseName("EmailIndex").IsUnique().HasFilter(null);
            entity.HasIndex(x => x.NormalizedUserName).HasDatabaseName("UserNameIndex").IsUnique().HasFilter(null);
            entity.HasIndex(x => x.ProvinceId).HasDatabaseName("IX_AspNetUsers_Province");
            entity.HasIndex(x => new { x.AccountType, x.AccountStatus }).HasDatabaseName("IX_AspNetUsers_TypeStatus")
                .IncludeProperties(x => new { x.FullName, x.CreatedAt });
        });

        modelBuilder.Entity<IdentityRole>(entity =>
        {
            entity.Property(x => x.Id).HasMaxLength(128).IsRequired();
            entity.Property(x => x.Name).HasMaxLength(256);
            entity.Property(x => x.NormalizedName).HasMaxLength(256);
            entity.HasIndex(x => x.NormalizedName).HasDatabaseName("RoleNameIndex").IsUnique()
                .HasFilter("([NormalizedName] IS NOT NULL)");
        });

        modelBuilder.Entity<IdentityUserRole<string>>(entity =>
        {
            entity.HasIndex(x => x.RoleId);
            entity.Property(x => x.UserId).HasMaxLength(128).IsRequired();
            entity.Property(x => x.RoleId).HasMaxLength(128).IsRequired();
            entity.HasAlternateKey(x => x.UserId).HasName("UQ_AspNetUserRoles_OneRolePerUser");
        });

        modelBuilder.Entity<IdentityRoleClaim<string>>(entity =>
        {
            entity.HasIndex(x => x.RoleId);
            entity.Property(x => x.RoleId).HasMaxLength(128).IsRequired();
        });

        modelBuilder.Entity<IdentityUserClaim<string>>(entity =>
        {
            entity.HasIndex(x => x.UserId);
            entity.Property(x => x.UserId).HasMaxLength(128).IsRequired();
        });

        modelBuilder.Entity<IdentityUserLogin<string>>(entity =>
        {
            entity.HasIndex(x => x.UserId);
            entity.Property(x => x.LoginProvider).HasMaxLength(128).IsRequired();
            entity.Property(x => x.ProviderKey).HasMaxLength(128).IsRequired();
            entity.Property(x => x.UserId).HasMaxLength(128).IsRequired();
        });

        modelBuilder.Entity<IdentityUserToken<string>>(entity =>
        {
            entity.Property(x => x.UserId).HasMaxLength(128).IsRequired();
            entity.Property(x => x.LoginProvider).HasMaxLength(128).IsRequired();
            entity.Property(x => x.Name).HasMaxLength(128).IsRequired();
        });

        modelBuilder.Entity<AgentService>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_AgentServices_User");
        modelBuilder.Entity<IdentityRoleClaim<string>>().HasOne<IdentityRole>().WithMany()
            .HasForeignKey(x => x.RoleId).OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("FK_AspNetRoleClaims_Role");
        modelBuilder.Entity<IdentityUserClaim<string>>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("FK_AspNetUserClaims_User");
        modelBuilder.Entity<IdentityUserLogin<string>>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("FK_AspNetUserLogins_User");
        modelBuilder.Entity<IdentityUserRole<string>>().HasOne<IdentityRole>().WithMany()
            .HasForeignKey(x => x.RoleId).OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("FK_AspNetUserRoles_Role");
        modelBuilder.Entity<IdentityUserRole<string>>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("FK_AspNetUserRoles_User");
        modelBuilder.Entity<ApplicationUser>().HasOne<Province>().WithMany()
            .HasForeignKey(x => x.ProvinceId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_AspNetUsers_Province");
        modelBuilder.Entity<IdentityUserToken<string>>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("FK_AspNetUserTokens_User");
        modelBuilder.Entity<Attachment>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UploadedByUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Attachments_Uploader");
        modelBuilder.Entity<AuditLog>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.ActorUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_AuditLogs_Actor");
        modelBuilder.Entity<MessageRead>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_MessageReads_User");
        modelBuilder.Entity<Message>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.SenderUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Messages_Sender");
        modelBuilder.Entity<Notification>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.CreatedByUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Notifications_CreatedBy");
        modelBuilder.Entity<Notification>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.RecipientUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Notifications_Recipient");
        modelBuilder.Entity<Offer>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.AgentUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Offers_Agent");
        modelBuilder.Entity<PaymentMethod>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_PaymentMethods_User");
        modelBuilder.Entity<Payment>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.RefundedByUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Payments_RefundedBy");
        modelBuilder.Entity<Payment>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.SettledByUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Payments_SettledBy");
        modelBuilder.Entity<Request>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.ClientUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_Requests_Client");
        modelBuilder.Entity<SupportTicket>().HasOne<ApplicationUser>().WithMany()
            .HasForeignKey(x => x.OwnerUserId).OnDelete(DeleteBehavior.NoAction)
            .HasConstraintName("FK_SupportTickets_Owner");

        modelBuilder.Entity<Department>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Departments_LocalProvince", "([Scope]='Central' OR [ProvinceId] IS NOT NULL)");
            t.HasCheckConstraint("CK_Departments_Scope", "([Scope]='Local' OR [Scope]='Central')");
        });

        modelBuilder.Entity<Request>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Requests_AskingPrice", "([AskingPrice] IS NULL OR [AskingPrice]>(0))");
            t.HasCheckConstraint("CK_Requests_Budget", "([Budget] IS NULL OR [Budget]>=(0) AND [Budget]<=(1000000))");
            t.HasCheckConstraint("CK_Requests_CarOnly", "([ServiceType]='CarMarketing' OR [CarMake] IS NULL AND [CarModel] IS NULL AND [CarYear] IS NULL AND [Mileage] IS NULL AND [Fuel] IS NULL)");
            t.HasCheckConstraint("CK_Requests_CarYear", "([CarYear] IS NULL OR [CarYear]>=(1950) AND [CarYear]<=(9999))");
            t.HasCheckConstraint("CK_Requests_Completed", "([Status]<>'Completed' OR [CompletedAt] IS NOT NULL AND [ExecutionStage]=(3))");
            t.HasCheckConstraint("CK_Requests_DaleelOnly", "([ServiceType]='Daleel' OR [ApplicationUrl] IS NULL AND [DurationMinutes] IS NULL AND [MeetingStartedAt] IS NULL AND [MeetingEndedAt] IS NULL AND [ClientJoinedAt] IS NULL AND [AgentJoinedAt] IS NULL AND [SessionReminderSentAt] IS NULL)");
            t.HasCheckConstraint("CK_Requests_Deleted", "([DeletedAt] IS NULL OR [Status]='Cancelled' AND [Visibility]='Hidden')");
            t.HasCheckConstraint("CK_Requests_Duration", "([DurationMinutes] IS NULL OR [DurationMinutes]>(0))");
            t.HasCheckConstraint("CK_Requests_MarketingOnly", "([ServiceType]='PropertyMarketing' OR [ServiceType]='CarMarketing' OR [Area] IS NULL AND [AskingPrice] IS NULL AND [ItemCondition] IS NULL AND [SaleStage] IS NULL)");
            t.HasCheckConstraint("CK_Requests_MeetingDates", "([MeetingEndedAt] IS NULL OR [MeetingStartedAt] IS NOT NULL AND [MeetingEndedAt]>=[MeetingStartedAt])");
            t.HasCheckConstraint("CK_Requests_Mileage", "([Mileage] IS NULL OR [Mileage]>=(0) AND [Mileage]<=(3000000))");
            t.HasCheckConstraint("CK_Requests_PreviousStatus", "([PreviousStatus] IS NULL OR ([PreviousStatus]='Active' OR [PreviousStatus]='AwaitingPayment' OR [PreviousStatus]='Published'))");
            t.HasCheckConstraint("CK_Requests_Priority", "([Priority]='Urgent' OR [Priority]='High' OR [Priority]='Normal')");
            t.HasCheckConstraint("CK_Requests_PropertyOnly", "([ServiceType]='PropertyMarketing' OR [PropertyKind] IS NULL AND [PropertySize] IS NULL)");
            t.HasCheckConstraint("CK_Requests_PropertySize", "([PropertySize] IS NULL OR [PropertySize]>(0))");
            t.HasCheckConstraint("CK_Requests_SaleStage", "([SaleStage] IS NULL OR ([SaleStage]='Sold' OR [SaleStage]='BuyerFound' OR [SaleStage]='Searching'))");
            t.HasCheckConstraint("CK_Requests_Stage", "([ExecutionStage]>=(0) AND [ExecutionStage]<=(3))");
            t.HasCheckConstraint("CK_Requests_Status", "([Status]='Cancelled' OR [Status]='Suspended' OR [Status]='Completed' OR [Status]='Active' OR [Status]='AwaitingPayment' OR [Status]='Published' OR [Status]='Draft')");
            t.HasCheckConstraint("CK_Requests_TargetDays", "([TargetDays] IS NULL OR [TargetDays]>=(1) AND [TargetDays]<=(365))");
            t.HasCheckConstraint("CK_Requests_TransactionOnly", "([ServiceType]='Transaction' OR [DepartmentId] IS NULL AND [CatalogueServiceId] IS NULL)");
            t.HasCheckConstraint("CK_Requests_Type", "([ServiceType]='PropertyMarketing' OR [ServiceType]='CarMarketing' OR [ServiceType]='Daleel' OR [ServiceType]='Transaction')");
            t.HasCheckConstraint("CK_Requests_Visibility", "([Visibility]='Hidden' OR [Visibility]='Visible')");
        });

        modelBuilder.Entity<Attachment>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Attachments_ContentType", "([ContentType]='image/webp' OR [ContentType]='image/png' OR [ContentType]='image/jpeg' OR [ContentType]='application/pdf')");
            t.HasCheckConstraint("CK_Attachments_Context", "([Purpose]='ChatDocument' AND [MessageId] IS NOT NULL AND [SizeBytes]<=(500000) OR ([Purpose]='PropertyPhoto' OR [Purpose]='CarExterior' OR [Purpose]='CarInterior') AND [MessageId] IS NULL AND ([ContentType]='image/webp' OR [ContentType]='image/png' OR [ContentType]='image/jpeg'))");
            t.HasCheckConstraint("CK_Attachments_Order", "([SortOrder]>=(0))");
            t.HasCheckConstraint("CK_Attachments_Purpose", "([Purpose]='ChatDocument' OR [Purpose]='PropertyPhoto' OR [Purpose]='CarExterior' OR [Purpose]='CarInterior')");
            t.HasCheckConstraint("CK_Attachments_Size", "([SizeBytes]>(0))");
        });

        modelBuilder.Entity<Review>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Reviews_Comment", "(len(ltrim(rtrim([Comment])))>=(15) AND len(ltrim(rtrim([Comment])))<=(1000))");
            t.HasCheckConstraint("CK_Reviews_Rating", "([Rating]>=(1) AND [Rating]<=(5))");
            t.HasCheckConstraint("CK_Reviews_Title", "(len(ltrim(rtrim([Title])))>=(3) AND len(ltrim(rtrim([Title])))<=(90))");
            t.HasCheckConstraint("CK_Reviews_Visibility", "([Visibility]='Hidden' OR [Visibility]='Visible')");
        });

        modelBuilder.Entity<Notification>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Notifications_Type", "([Type]='Admin' OR [Type]='Support' OR [Type]='Review' OR [Type]='Message' OR [Type]='Payment' OR [Type]='Request' OR [Type]='Offer')");
        });

        modelBuilder.Entity<Offer>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Offers_Days", "([Days]>=(1) AND [Days]<=(365))");
            t.HasCheckConstraint("CK_Offers_Notes", "(len(ltrim(rtrim([Notes])))>=(10) AND len(ltrim(rtrim([Notes])))<=(1500))");
            t.HasCheckConstraint("CK_Offers_Price", "([Price]>=(1) AND [Price]<=(100000))");
            t.HasCheckConstraint("CK_Offers_Status", "([Status]='Cancelled' OR [Status]='Blocked' OR [Status]='Withdrawn' OR [Status]='Rejected' OR [Status]='Accepted' OR [Status]='Pending')");
        });

        modelBuilder.Entity<AuditLog>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_AuditLogs_AfterJson", "([AfterJson] IS NULL OR isjson([AfterJson])=(1))");
            t.HasCheckConstraint("CK_AuditLogs_BeforeJson", "([BeforeJson] IS NULL OR isjson([BeforeJson])=(1))");
        });

        modelBuilder.Entity<PaymentMethod>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_PaymentMethods_Brand", "([Brand]='Mastercard' OR [Brand]='Visa')");
            t.HasCheckConstraint("CK_PaymentMethods_DefaultActive", "([IsDefault]=(0) OR [IsActive]=(1))");
            t.HasCheckConstraint("CK_PaymentMethods_ExpiryMonth", "([ExpiryMonth]>=(1) AND [ExpiryMonth]<=(12))");
            t.HasCheckConstraint("CK_PaymentMethods_ExpiryYear", "([ExpiryYear]>=(2000) AND [ExpiryYear]<=(9999))");
            t.HasCheckConstraint("CK_PaymentMethods_LastFour", "(NOT [LastFour] like '%[^0-9]%')");
            t.HasCheckConstraint("CK_PaymentMethods_Provider", "([ProviderToken] IS NULL OR [ProviderName] IS NOT NULL)");
        });

        modelBuilder.Entity<Payment>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Payments_Amounts", "([AgentAmount]>=(0) AND [AgentAmount]<=(100000) AND ([ServiceFee]>=(0) AND [ServiceFee]<=(100000)))");
            t.HasCheckConstraint("CK_Payments_Currency", "([Currency]='JOD')");
            t.HasCheckConstraint("CK_Payments_Entitlement", "([EntitlementStatus]='Cancelled' OR [EntitlementStatus]='Settled' OR [EntitlementStatus]='Pending' OR [EntitlementStatus]='Held' OR [EntitlementStatus]='AwaitingPayment')");
            t.HasCheckConstraint("CK_Payments_LastFour", "([MethodLastFour] IS NULL OR NOT [MethodLastFour] like '%[^0-9]%')");
            t.HasCheckConstraint("CK_Payments_Method", "([MethodType] IS NULL OR ([MethodType]='Legacy' OR [MethodType]='CliQ' OR [MethodType]='Efawateercom' OR [MethodType]='Bill' OR [MethodType]='Card'))");
            t.HasCheckConstraint("CK_Payments_Paid", "(NOT ([Status]='Refunded' OR [Status]='Paid') OR [PaidAt] IS NOT NULL AND [ReceiptNumber] IS NOT NULL)");
            t.HasCheckConstraint("CK_Payments_Refunded", "([Status]<>'Refunded' OR [EntitlementStatus]='Cancelled' AND [SettledAt] IS NULL AND [RefundedAt] IS NOT NULL AND [RefundedByUserId] IS NOT NULL AND [RefundReason] IS NOT NULL)");
            t.HasCheckConstraint("CK_Payments_Settled", "([EntitlementStatus]<>'Settled' OR [Status]='Paid' AND [SettlementHold]=(0) AND [SettledAt] IS NOT NULL AND [SettledByUserId] IS NOT NULL)");
            t.HasCheckConstraint("CK_Payments_Status", "([Status]='Legacy' OR [Status]='Refunded' OR [Status]='Cancelled' OR [Status]='Failed' OR [Status]='Paid' OR [Status]='Processing' OR [Status]='Pending')");
        });

        modelBuilder.Entity<ApplicationUser>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_AspNetUsers_AccountType", "([AccountType]='Admin' OR [AccountType]='Agent' OR [AccountType]='Client')");
            t.HasCheckConstraint("CK_AspNetUsers_AgentApproval", "([AgentApprovalStatus] IS NULL OR [AccountType]='Agent' AND ([AgentApprovalStatus]='Approved' OR [AgentApprovalStatus]='Pending'))");
            t.HasCheckConstraint("CK_AspNetUsers_FailedCount", "([AccessFailedCount]>=(0))");
            t.HasCheckConstraint("CK_AspNetUsers_FullName", "(len(ltrim(rtrim([FullName])))>=(2) AND len(ltrim(rtrim([FullName])))<=(90))");
            t.HasCheckConstraint("CK_AspNetUsers_Status", "([AccountStatus]='Suspended' OR [AccountStatus]='Active')");
        });

        modelBuilder.Entity<PaymentAttempt>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_PaymentAttempts_Amounts", "([AgentAmount]>=(0) AND [ServiceFee]>=(0))");
            t.HasCheckConstraint("CK_PaymentAttempts_Finished", "([Status]='Processing' AND [FinishedAt] IS NULL OR [Status]<>'Processing' AND [FinishedAt] IS NOT NULL AND [FinishedAt]>=[CreatedAt])");
            t.HasCheckConstraint("CK_PaymentAttempts_ProviderName","[ProviderName] IS NULL OR [ProviderName] IN ('Simulated','CliQ')");
            t.HasCheckConstraint("CK_PaymentAttempts_Method", "([MethodType]='CliQ' OR [MethodType]='Efawateercom' OR [MethodType]='Bill' OR [MethodType]='Card')");
            t.HasCheckConstraint("CK_PaymentAttempts_Reference", "([ProviderReference] IS NULL OR [ProviderName] IS NOT NULL)");
            t.HasCheckConstraint("CK_PaymentAttempts_Status", "([Status]='Cancelled' OR [Status]='Failed' OR [Status]='Paid' OR [Status]='Processing')");
        });

        modelBuilder.Entity<Buyer>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Buyers_Decision", "([Status]='Pending' AND [DecidedAt] IS NULL OR [Status]<>'Pending' AND [DecidedAt] IS NOT NULL)");
            t.HasCheckConstraint("CK_Buyers_Price", "([AgreedPrice]>(0))");
            t.HasCheckConstraint("CK_Buyers_Status", "([Status]='Declined' OR [Status]='Sold' OR [Status]='Pending')");
        });

        modelBuilder.Entity<SupportTicket>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_SupportTickets_CategoryReason", "([Category]='Requests' AND ([ReasonCode]='Documents' OR [ReasonCode]='Agent' OR [ReasonCode]='Progress' OR [ReasonCode]='Delay') OR [Category]='Payments' AND ([ReasonCode]='Amount' OR [ReasonCode]='Receipt' OR [ReasonCode]='Duplicate' OR [ReasonCode]='Failed') OR [Category]='Technical' AND ([ReasonCode]='Notification' OR [ReasonCode]='Account' OR [ReasonCode]='Form' OR [ReasonCode]='Page') OR [Category]='Other' AND ([ReasonCode]='Other' OR [ReasonCode]='Suggestion' OR [ReasonCode]='General'))");
            t.HasCheckConstraint("CK_SupportTickets_Description", "(len(ltrim(rtrim([Description])))>=(20) AND len(ltrim(rtrim([Description])))<=(2000))");
            t.HasCheckConstraint("CK_SupportTickets_Priority", "([Priority]='High' OR [Priority]='Normal')");
            t.HasCheckConstraint("CK_SupportTickets_RequestRequired", "(NOT ([Category]='Payments' OR [Category]='Requests') OR [RequestId] IS NOT NULL)");
            t.HasCheckConstraint("CK_SupportTickets_Status", "([Status]='Closed' OR [Status]='Resolved' OR [Status]='InProgress' OR [Status]='Open')");
        });

        modelBuilder.Entity<ServiceCategory>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_ServiceCategories_Order", "([SortOrder]>=(1) AND [SortOrder]<=(999))");
            t.HasCheckConstraint("CK_ServiceCategories_Status", "([Status]='Disabled' OR [Status]='Active')");
        });

        modelBuilder.Entity<AgentService>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_AgentServices_Type", "([ServiceType]='PropertyMarketing' OR [ServiceType]='CarMarketing' OR [ServiceType]='Daleel' OR [ServiceType]='Transaction')");
        });

        modelBuilder.Entity<Message>().ToTable(t =>
        {
            t.HasCheckConstraint("CK_Messages_Body", "([Kind]='Attachment' OR [Body] IS NOT NULL AND len(ltrim(rtrim([Body])))>=(1))");
            t.HasCheckConstraint("CK_Messages_Context", "([RequestId] IS NOT NULL AND [SupportTicketId] IS NULL OR [RequestId] IS NULL AND [SupportTicketId] IS NOT NULL)");
            t.HasCheckConstraint("CK_Messages_Kind", "([Kind]='AdminNote' OR [Kind]='Attachment' OR [Kind]='StageNote' OR [Kind]='Message')");
            t.HasCheckConstraint("CK_Messages_NoSelfReply", "([ReplyToMessageId] IS NULL OR [ReplyToMessageId]<>[Id])");
            t.HasCheckConstraint("CK_Messages_RequestKinds", "(NOT ([Kind]='AdminNote' OR [Kind]='Attachment' OR [Kind]='StageNote') OR [RequestId] IS NOT NULL)");
            t.HasCheckConstraint("CK_Messages_Sender", "([IsAutomatic]=(1) OR [SenderUserId] IS NOT NULL)");
            t.HasCheckConstraint("CK_Messages_Stage", "([TimelineStage] IS NULL OR ([TimelineStage]='Complete' OR [TimelineStage]='Buyer' OR [TimelineStage]='Search' OR [TimelineStage]='Followup' OR [TimelineStage]='Start' OR [TimelineStage]='Paid' OR [TimelineStage]='Selected' OR [TimelineStage]='Offers' OR [TimelineStage]='Published'))");
            t.HasCheckConstraint("CK_Messages_StageNote", "([Kind]<>'StageNote' OR [RequestId] IS NOT NULL AND [TimelineStage] IS NOT NULL)");
        });
    }
}
