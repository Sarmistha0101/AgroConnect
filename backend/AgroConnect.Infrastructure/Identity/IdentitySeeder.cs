
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;

namespace AgroConnect.Infrastructure.Identity;

public static class IdentitySeeder
{
    // Create the required Identity roles
    public static async Task SeedRolesAsync(
        RoleManager<IdentityRole> roleManager)
    {
        string[] roles =
        {
            "Admin",
            "Farmer",
            "Buyer",
            "AgriculturalExpert"
        };

        foreach (var role in roles)
        {
            bool roleExists = await roleManager.RoleExistsAsync(role);

            if (!roleExists)
            {
                var result = await roleManager.CreateAsync(
                    new IdentityRole(role));

                if (!result.Succeeded)
                {
                    string errors = string.Join(
                        ", ",
                        result.Errors.Select(e => e.Description));

                    throw new InvalidOperationException(
                        $"Failed to create role {role}: {errors}");
                }
            }
        }
    }

    // Create or find the initial Admin user
    public static async Task SeedAdminUserAsync(
        UserManager<ApplicationUser> userManager,
        IConfiguration configuration)
    {
        string? email = configuration["Admin:Email"];
        string? password = configuration["Admin:Password"];

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException(
                "Admin email or password is missing from configuration.");
        }

        // Find existing Admin account
        var adminUser = await userManager.FindByEmailAsync(email);

        // Create account if it does not exist
        if (adminUser == null)
        {
            adminUser = new ApplicationUser
            {
                UserName = email,
                Email = email,
                EmailConfirmed = true,
                FullName = "AgroConnect Administrator"
            };

            var createResult = await userManager.CreateAsync(
                adminUser,
                password);

            if (!createResult.Succeeded)
            {
                string errors = string.Join(
                    ", ",
                    createResult.Errors.Select(e => e.Description));

                throw new InvalidOperationException(
                    $"Failed to create Admin user: {errors}");
            }
        }

        // Assign Admin role if not already assigned
        bool isAdmin = await userManager.IsInRoleAsync(
            adminUser,
            "Admin");

        if (!isAdmin)
        {
            var roleResult = await userManager.AddToRoleAsync(
                adminUser,
                "Admin");

            if (!roleResult.Succeeded)
            {
                string errors = string.Join(
                    ", ",
                    roleResult.Errors.Select(e => e.Description));

                throw new InvalidOperationException(
                    $"Failed to assign Admin role: {errors}");
            }
        }

        // Reset Admin password only when explicitly enabled
        bool.TryParse(
            configuration["Admin:ResetPassword"],
            out bool shouldResetPassword);

        if (shouldResetPassword)
        {
            var resetToken =
                await userManager.GeneratePasswordResetTokenAsync(
                    adminUser);

            var resetResult = await userManager.ResetPasswordAsync(
                adminUser,
                resetToken,
                password);

            if (!resetResult.Succeeded)
            {
                string errors = string.Join(
                    ", ",
                    resetResult.Errors.Select(e => e.Description));

                throw new InvalidOperationException(
                    $"Failed to reset Admin password: {errors}");
            }
        }
    }
}
