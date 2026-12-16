using System.Net;
using System.Net.Mail;
using System.Text;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Wakeel.Models;

namespace Wakeel.Services.Accounts;

public sealed class PasswordRecoveryTokenOptions : DataProtectionTokenProviderOptions;

public sealed class PasswordRecoveryTokenProvider(IDataProtectionProvider protection,
    IOptions<PasswordRecoveryTokenOptions> options,ILogger<DataProtectorTokenProvider<ApplicationUser>> logger)
    : DataProtectorTokenProvider<ApplicationUser>(protection,options,logger)
{
    public override Task<string> GenerateAsync(string purpose,UserManager<ApplicationUser> manager,ApplicationUser user)=>
        base.GenerateAsync(purpose+":"+user.Email,manager,user);

    public override Task<bool> ValidateAsync(string purpose,string token,UserManager<ApplicationUser> manager,ApplicationUser user)=>
        base.ValidateAsync(purpose+":"+user.Email,token,manager,user);
}

public sealed class PasswordRecoveryMail(IConfiguration configuration,IWebHostEnvironment environment,
    UserManager<ApplicationUser> users,ILogger<PasswordRecoveryMail> logger)
{
    internal const string PendingConfirmationKey="Wakeel.PendingConfirmation";
    internal const string ConfirmationDeliveryErrorKey="Wakeel.ConfirmationDeliveryError";
    private readonly IConfigurationSection settings=configuration.GetSection("PasswordRecovery");
    private string? SmtpHost=>settings["SmtpHost"];
    private static string PickupDirectory=>Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Wakeel","PasswordRecovery");

    public bool IsLocalPickup(HttpContext context)=>environment.IsDevelopment() &&
        string.IsNullOrWhiteSpace(SmtpHost) && context.Connection.RemoteIpAddress is IPAddress ip &&
        IPAddress.IsLoopback(ip.IsIPv4MappedToIPv6?ip.MapToIPv4():ip);

    public Uri? AccountPage(HttpContext context,string path)
    {
        var localPickup=IsLocalPickup(context);
        if(!localPickup && (string.IsNullOrWhiteSpace(SmtpHost) ||
            !MailAddress.TryCreate(settings["FromAddress"],out _)))return null;
        if(MobileAccountLinks.ConfiguredOrigin(configuration) is { } mobileOrigin)
            return new Uri(mobileOrigin,path);
        var origin=settings["PublicOrigin"];
        if(string.IsNullOrWhiteSpace(origin) && localPickup)
            origin="https://localhost:7270";
        if(!Uri.TryCreate(origin,UriKind.Absolute,out var address) || address.Scheme!=Uri.UriSchemeHttps ||
            address.AbsolutePath!="/" || address.UserInfo!="" || address.Query!="" || address.Fragment!="")
            return null;
        return new Uri(address,path);
    }

    public async Task<bool> SendAccountLinkAsync(HttpContext context,ApplicationUser user,bool confirmation,
        CancellationToken cancellationToken)
    {
        var page=AccountPage(context,confirmation?"/account/confirm-email":"/account/reset-password");
        if(page==null || user.Email==null)return false;
        var token=confirmation?await users.GenerateEmailConfirmationTokenAsync(user)
            :await users.GeneratePasswordResetTokenAsync(user);
        var link=new UriBuilder(page){
            Fragment="id="+Uri.EscapeDataString(user.Id)+"&token="+Uri.EscapeDataString(token)
        }.Uri;
        try
        {
            var localPickup=IsLocalPickup(context);
            if(confirmation)await SendConfirmationAsync(user.Email,link,localPickup,cancellationToken);
            else await SendResetAsync(user.Email,link,localPickup,cancellationToken);
            return true;
        }
        catch(Exception ex) when(ex is SmtpException or InvalidOperationException or IOException or UnauthorizedAccessException)
        {
            logger.LogWarning("Account mail delivery failed ({ErrorType}).",ex.GetType().Name);
            return false;
        }
    }

    private Task SendResetAsync(string recipient,Uri link,bool localPickup,CancellationToken cancellationToken)=>
        SendAsync(recipient,link,localPickup,"إعادة تعيين كلمة المرور",
            "تلقّينا طلبًا لتعيين كلمة مرور جديدة لحسابك على وكيل.", "تعيين كلمة مرور جديدة",
            cancellationToken);

    private Task SendConfirmationAsync(string recipient,Uri link,bool localPickup,CancellationToken cancellationToken)=>
        SendAsync(recipient,link,localPickup,"تأكيد البريد الإلكتروني",
            "أكّد عنوان بريدك الإلكتروني لاستخدامه في استعادة حسابك على وكيل.", "فتح صفحة تأكيد البريد",
            cancellationToken);

    private async Task SendAsync(string recipient,Uri link,bool localPickup,string title,string instruction,
        string linkLabel,CancellationToken cancellationToken)
    {
        var from=localPickup?"wakeel@localhost":settings["FromAddress"];
        if(string.IsNullOrWhiteSpace(from) || !localPickup && string.IsNullOrWhiteSpace(SmtpHost))
            throw new InvalidOperationException("Password recovery mail is not configured.");
        const string expiry="الرابط صالح لمدة ٣٠ دقيقة.";
        const string fallback="إذا لم يعمل الزر، انسخ الرابط كاملًا والصقه في شريط عنوان المتصفح.";
        const string ignore="إذا لم تطلب هذا الإجراء، يمكنك تجاهل الرسالة.";
        var accessNote=link.IsLoopback?" افتح الرابط من نفس الجهاز اللي عليه وكيل.":"";
        var href=WebUtility.HtmlEncode(link.AbsoluteUri);
        var heading=WebUtility.HtmlEncode(title);
        var html=$"""
            <!doctype html>
            <html lang="ar" dir="rtl">
            <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{heading} | وكيل</title></head>
            <body dir="rtl" style="margin:0;padding:0;background:#edf3fa;color:#173552;font-family:Tahoma,Arial,sans-serif;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#edf3fa;">
                <tr><td align="center" style="padding:28px 12px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" dir="rtl"
                         style="max-width:560px;background:#ffffff;border:1px solid #dae6f2;border-radius:18px;">
                    <tr><td style="padding:20px 26px;background:#153c60;color:#ffffff;border-radius:17px 17px 0 0;text-align:right;">
                      <strong style="font-size:25px;">وكيل</strong>
                      <span dir="ltr" style="font-size:11px;letter-spacing:2px;color:#cde8f6;">&nbsp; WAKEEL</span>
                    </td></tr>
                    <tr><td style="padding:29px 26px;text-align:right;">
                      <h1 style="font-size:25px;line-height:1.45;margin:0 0 12px;">{heading}</h1>
                      <p style="font-size:15px;line-height:1.8;margin:0 0 22px;color:#415b74;">{WebUtility.HtmlEncode(instruction)}</p>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr><td bgcolor="#1d56c1" align="center" style="border-radius:9px;">
                          <a href="{href}" target="_blank" rel="noopener noreferrer"
                             style="display:block;background-color:#1d56c1;border:12px solid #1d56c1;border-radius:9px;color:#ffffff;text-align:center;text-decoration:none;font-size:15px;font-weight:bold;line-height:22px;">{WebUtility.HtmlEncode(linkLabel)}</a>
                        </td></tr>
                      </table>
                      <p style="font-size:13px;line-height:1.75;margin:20px 0 0;color:#415b74;">{expiry}{accessNote}</p>
                    </td></tr>
                    <tr><td style="padding:17px 26px;border-top:1px solid #e4edf6;color:#415b74;text-align:right;font-size:13px;line-height:1.7;">
                      <p style="margin:0 0 10px;">{ignore}</p>
                      <p style="margin:0 0 5px;">{fallback}</p>
                      <p dir="ltr" style="margin:0;text-align:left;word-break:break-all;overflow-wrap:anywhere;">
                        <a href="{href}" target="_blank" rel="noopener noreferrer" style="color:#244f93;text-decoration:underline;">{href}</a>
                      </p>
                    </td></tr>
                  </table>
                </td></tr>
              </table>
            </body>
            </html>
            """;
        using var message=new MailMessage(new MailAddress(from,"Wakeel | وكيل"),new MailAddress(recipient))
        {
            Subject=title+" | وكيل",
            SubjectEncoding=Encoding.UTF8
        };
        var plainText=$"{instruction}\r\n\r\n{link.AbsoluteUri}\r\n\r\n{expiry}{accessNote}\r\n{ignore}";
        message.AlternateViews.Add(AlternateView.CreateAlternateViewFromString(plainText,Encoding.UTF8,"text/plain"));
        message.AlternateViews.Add(AlternateView.CreateAlternateViewFromString(html,Encoding.UTF8,"text/html"));
        using var client=new SmtpClient();
        if(localPickup)
        {
            Directory.CreateDirectory(PickupDirectory);
            client.DeliveryMethod=SmtpDeliveryMethod.SpecifiedPickupDirectory;
            client.PickupDirectoryLocation=PickupDirectory;
        }
        else
        {
            client.Host=SmtpHost!;
            client.Port=settings.GetValue("SmtpPort",587);
            client.EnableSsl=true;
            if(!string.IsNullOrWhiteSpace(settings["Username"]))
                client.Credentials=new NetworkCredential(settings["Username"],settings["Password"]);
        }
        await client.SendMailAsync(message,cancellationToken);
    }
}
