using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;

namespace Wakeel.Data;

internal static class AdminSeeder
{
    internal static async Task SeedAsync(ApplicationDbContext db, UserManager<ApplicationUser> users,
        IConfiguration config, ILogger logger)
    {
        var email = config["Seed:AdminEmail"]?.Trim();
        var password = config["Seed:AdminPassword"];
        var fullName = config["Seed:AdminFullName"]?.Trim();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password) || string.IsNullOrWhiteSpace(fullName))
        {
            logger.LogWarning("Admin seed skipped: seed settings are incomplete.");
            return;
        }

        await using var transaction = await db.Database.BeginTransactionAsync();
        // Serialize the check and both Identity writes across concurrent application starts.
        await db.Database.ExecuteSqlRawAsync("""
            DECLARE @result int;
            EXEC @result = sys.sp_getapplock @Resource = 'Wakeel.AdminSeed',
                @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 15000;
            IF @result < 0 THROW 50001, 'Could not acquire admin seed lock.', 1;
            """);
        var normalizedRole = users.NormalizeName("Admin");
        var role = await db.Roles.SingleOrDefaultAsync(r => r.NormalizedName == normalizedRole);
        if (role?.Name is null)
            throw new InvalidOperationException("The existing Admin role is required.");

        if (await db.UserRoles.AnyAsync(link => link.RoleId == role.Id))
            return;

        if (await users.FindByEmailAsync(email) is not null || await users.FindByNameAsync(email) is not null)
        {
            logger.LogWarning("Admin seed skipped: seed identity is already assigned to an existing account.");
            return;
        }
        if (fullName.Length is < 2 or > 90)
            throw new InvalidOperationException("Seed:AdminFullName must contain 2 to 90 characters.");

        var admin = new ApplicationUser { UserName = email, Email = email, FullName = fullName,
            AccountType = "Admin", AccountStatus = "Active" };
        EnsureSucceeded(await users.CreateAsync(admin, password));
        EnsureSucceeded(await users.AddToRoleAsync(admin, role.Name));
        await transaction.CommitAsync();
        logger.LogInformation("Admin seed completed.");
    }

    private static void EnsureSucceeded(IdentityResult result)
    {
        if (!result.Succeeded)
            throw new InvalidOperationException("Admin seed failed: " + string.Join(", ", result.Errors.Select(e => e.Code)));
    }
}
