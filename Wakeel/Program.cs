using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using System.Threading.RateLimiting;
using Wakeel.Data;
using Wakeel.Models;
using Wakeel.Services.Accounts;

var builder = WebApplication.CreateBuilder(args);
var mobileAccountOrigin=MobileAccountLinks.ConfiguredOrigin(builder.Configuration);
if(mobileAccountOrigin!=null)
{
    var localUrls=builder.Configuration[WebHostDefaults.ServerUrlsKey]
        ?? "https://localhost:7270;http://localhost:5230";
    builder.WebHost.UseUrls(localUrls.TrimEnd(';')+$";http://127.0.0.1:{MobileAccountLinks.Port}");
}

// Add services to the container.
builder.Services.AddControllersWithViews();
builder.Services.AddAntiforgery(options=>options.Cookie.SecurePolicy=CookieSecurePolicy.SameAsRequest);
builder.Services.AddMemoryCache();
builder.Services.AddScoped<Wakeel.Services.Assistant.AssistantWalletStore>();
builder.Services.AddHttpClient<Wakeel.Services.Assistant.OllamaAssistantClient>(c=>{
    c.BaseAddress=new Uri(builder.Configuration["Assistant:Ollama:BaseUrl"]!);c.Timeout=TimeSpan.FromSeconds(60);
});
if(builder.Environment.IsDevelopment())builder.Services.AddHostedService<Wakeel.Services.Assistant.AssistantWarmup>();

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("DefaultConnection is missing.")));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Stores.MaxLengthForKeys = 128;
    options.Stores.SchemaVersion = IdentitySchemaVersions.Version1;
    options.User.RequireUniqueEmail = true;
    options.Password.RequiredLength = 12;
    options.Tokens.PasswordResetTokenProvider = "WakeelPasswordRecovery";
    options.Tokens.EmailConfirmationTokenProvider = "WakeelPasswordRecovery";
}).AddEntityFrameworkStores<ApplicationDbContext>().AddDefaultTokenProviders()
  .AddTokenProvider<PasswordRecoveryTokenProvider>("WakeelPasswordRecovery");
var google = builder.Configuration.GetSection("Authentication:Google");
if (!string.IsNullOrWhiteSpace(google["ClientId"]) && !string.IsNullOrWhiteSpace(google["ClientSecret"]))
{
    builder.Services.AddAuthentication().AddGoogle(options =>
    {
        options.ClientId = google["ClientId"]!;
        options.ClientSecret = google["ClientSecret"]!;
        options.SignInScheme = IdentityConstants.ExternalScheme;
        options.ClaimActions.MapJsonKey("google_email_verified", "email_verified");
        options.Events.OnRemoteFailure = context =>
        {
            context.HandleResponse();
            context.Response.Redirect("/account/google/failed");
            return Task.CompletedTask;
        };
    });
}
builder.Services.Configure<PasswordRecoveryTokenOptions>(options => {
    options.Name = "WakeelPasswordRecovery";
    options.TokenLifespan = TimeSpan.FromMinutes(30);
});
builder.Services.AddScoped<PasswordRecoveryMail>();
builder.Services.AddRateLimiter(options => {
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("offer-comparison", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown", _ => new FixedWindowRateLimiterOptions {
            PermitLimit = 20, Window = TimeSpan.FromMinutes(1)
        }));
    options.AddPolicy("password-recovery", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown", _ => new FixedWindowRateLimiterOptions {
            PermitLimit = 12, Window = TimeSpan.FromMinutes(15)
        }));
});
builder.Services.ConfigureApplicationCookie(options =>
{
    options.LoginPath = "/master-login/login.html";
    options.ReturnUrlParameter = "next";
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});
builder.Services.AddHttpClient<Wakeel.Services.Payments.CliqJoPaccPaymentProvider>(c => c.Timeout = TimeSpan.FromSeconds(30)).ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false, UseCookies = false });
var selectedProvider=builder.Configuration["Payment:Provider"] ?? "Simulated";
var usePayPal=selectedProvider.Equals("PayPal",StringComparison.OrdinalIgnoreCase);
if(usePayPal)selectedProvider=builder.Configuration["Payment:WalletProvider"]??"Simulated";
var livePayPal=builder.Configuration["PayPal:Mode"]?.Equals("Live",StringComparison.OrdinalIgnoreCase)==true;
var paypalOptions=new Wakeel.Services.Payments.PayPalOptions(usePayPal,builder.Configuration["PayPal:ClientId"],
    builder.Configuration["PayPal:Secret"],livePayPal,builder.Configuration.GetValue("PayPal:UsdPerJod",livePayPal?0m:1.41m));
builder.Services.AddSingleton(paypalOptions);
builder.Services.AddHttpClient<Wakeel.Services.Payments.PayPalGateway>(client=>{
    client.BaseAddress=new Uri(livePayPal?"https://api-m.paypal.com/":"https://api-m.sandbox.paypal.com/");
    client.Timeout=TimeSpan.FromSeconds(12);
}).ConfigurePrimaryHttpMessageHandler(()=>new HttpClientHandler{AllowAutoRedirect=false,UseCookies=false});
builder.Services.AddScoped<Wakeel.Services.Payments.PayPalCheckoutService>();
builder.Services.AddScoped<Wakeel.Services.Payments.PayPalWalletService>();
if(usePayPal)builder.Services.AddHostedService<Wakeel.Services.Payments.PayPalPolling>();
var simulate=selectedProvider.Equals("Simulated",StringComparison.OrdinalIgnoreCase);
if(simulate && !builder.Environment.IsDevelopment() && !builder.Configuration.GetValue<bool>("Payment:AllowSimulation"))
    throw new InvalidOperationException("Simulated payments require Development or Payment:AllowSimulation=true.");
if(!simulate && !selectedProvider.Equals("CliQ",StringComparison.OrdinalIgnoreCase))
    throw new InvalidOperationException("Unsupported Payment:Provider.");
var timeout=simulate ? builder.Configuration.GetValue("Payment:SimulationTimeoutMinutes",2) : builder.Configuration.GetValue("Payment:AttemptTimeoutMinutes",30);
if(timeout<1)throw new InvalidOperationException("Payment:AttemptTimeoutMinutes must be positive.");
builder.Services.AddSingleton(new Wakeel.Services.Payments.PaymentSettings(timeout));
if(simulate)
{
    builder.Services.AddSingleton<Wakeel.Services.Payments.IPaymentProvider,Wakeel.Services.Payments.SimulatedPaymentProvider>();

}
else builder.Services.AddScoped<Wakeel.Services.Payments.IPaymentProvider>(sp => sp.GetRequiredService<Wakeel.Services.Payments.CliqJoPaccPaymentProvider>());
if(simulate)builder.Services.AddHostedService<Wakeel.Services.Payments.SimulationExpiry>();
if(!simulate)builder.Services.AddHostedService<Wakeel.Services.Payments.CliqPollingService>();
builder.Services.AddScoped<Wakeel.Services.Payments.PaymentService>();
builder.Services.AddScoped<WorkspaceReader>();
builder.Services.AddHostedService<SessionReminders>();
builder.Services.AddHostedService<DeliveryConfirmationWorker>();
builder.Services.Configure<SecurityStampValidatorOptions>(options=>options.ValidationInterval=TimeSpan.Zero);
builder.Services.AddAuthorization();

var app = builder.Build();

if(mobileAccountOrigin!=null)
    app.Use(next=>context=>MobileAccountLinks.FilterAsync(context,next,mobileAccountOrigin.Host));

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();


await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    app.Logger.LogInformation("WakeelDb reference counts: {Provinces} provinces, {Roles} roles.",
        await db.Provinces.CountAsync(), await db.Roles.CountAsync());
    await AdminSeeder.SeedAsync(db, scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>(),
        app.Configuration, app.Logger);
}

await app.RunAsync();

