using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();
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
}).AddEntityFrameworkStores<ApplicationDbContext>().AddDefaultTokenProviders();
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

