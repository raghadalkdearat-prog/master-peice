using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace Wakeel.Models;
public class Wallet {
    [Key,MaxLength(128)] public string UserId {get;set;}=null!;
    [Column(TypeName="decimal(10,3)")] public decimal Balance {get;set;}
    public DateTime CreatedAt {get;set;} public DateTime UpdatedAt {get;set;}
    [Timestamp] public byte[] RowVersion {get;set;}=null!;
}
public class WalletTransaction {
    public long Id {get;set;}
    [MaxLength(128)] public string UserId {get;set;}=null!;
    [Column(TypeName="varchar(30)")] public string Type {get;set;}=null!;
    [Column(TypeName="decimal(10,3)")] public decimal Amount {get;set;}
    [Column(TypeName="decimal(10,3)")] public decimal BalanceAfter {get;set;}
    [MaxLength(100)] public string Reference {get;set;}=null!;
    public DateTime CreatedAt {get;set;}
}
public class WalletTopUp {
    public int Id {get;set;}
    [MaxLength(128)] public string UserId {get;set;}=null!;
    [Column(TypeName="decimal(10,3)")] public decimal Amount {get;set;}
    [Column(TypeName="varchar(20)")] public string Status {get;set;}=null!;
    [Column(TypeName="varchar(30)")] public string ProviderName {get;set;}=null!;
    [MaxLength(100)] public string MerchantReference {get;set;}=null!;
    [MaxLength(100)] public string? ProviderMessageId {get;set;}
    [Column(TypeName="decimal(19,2)")] public decimal? ProviderAmount {get;set;}
    public DateTime? CaptureStartedAt {get;set;}
    [MaxLength(100)] public string? ProviderCaptureId {get;set;}
    public DateTime CreatedAt {get;set;} public DateTime ExpiresAt {get;set;} public DateTime? CompletedAt {get;set;}
    [Timestamp] public byte[] RowVersion {get;set;}=null!;
}
