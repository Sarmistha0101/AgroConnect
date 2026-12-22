
using AgroConnect.Application.DTOs.AdminUsers;
using AgroConnect.Infrastructure.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminUsersController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;

    public AdminUsersController(
        UserManager<ApplicationUser> userManager)
    {
        _userManager = userManager;
    }

    // GET: api/AdminUsers
    // GET: api/AdminUsers?search=sam
    // GET: api/AdminUsers?role=Farmer
    [HttpGet]
    public async Task<IActionResult> GetAllUsers(        [FromQuery] string? search,        [FromQuery] string? role)
    {
        var usersQuery = _userManager.Users.AsQueryable();

        // Search by full name or email
        if (!string.IsNullOrWhiteSpace(search))
        {
            search = search.Trim();

            usersQuery = usersQuery.Where(u =>
                u.FullName.Contains(search) ||
                (u.Email != null && u.Email.Contains(search)));
        }

        var users = await usersQuery
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync();

        var result = new List<AdminUserResponse>();

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);

            // Filter users by role
            if (!string.IsNullOrWhiteSpace(role) &&
                !roles.Contains(
                    role,
                    StringComparer.OrdinalIgnoreCase))
            {
                continue;
            }

            result.Add(new AdminUserResponse
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Address = user.Address,
                CreatedAt = user.CreatedAt,
                Roles = roles.ToList()
            });
        }

        return Ok(result);
    }

    // GET: api/AdminUsers/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserById(string id)
    {
        var user = await _userManager.FindByIdAsync(id);

        if (user == null)
        {
            return NotFound(new
            {
                message = "User not found."
            });
        }

        var roles = await _userManager.GetRolesAsync(user);

        var response = new AdminUserResponse
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber,
            Address = user.Address,
            CreatedAt = user.CreatedAt,
            Roles = roles.ToList()
        };

        return Ok(response);
    }

// PUT: api/AdminUsers/{id}/role
[HttpPut("{id}/role")]
public async Task<IActionResult> UpdateUserRole(
    string id,
    [FromBody] UpdateUserRoleRequest request)
{
    if (string.IsNullOrWhiteSpace(request.Role))
    {
        return BadRequest(new
        {
            message = "Role is required."
        });
    }

    string[] allowedRoles =
    {
        "Farmer",
        "Buyer",
        "AgriculturalExpert",
        "Admin"
    };

    if (!allowedRoles.Contains(
        request.Role,
        StringComparer.OrdinalIgnoreCase))
    {
        return BadRequest(new
        {
            message = "Invalid role selected."
        });
    }

    var user = await _userManager.FindByIdAsync(id);

    if (user == null)
    {
        return NotFound(new
        {
            message = "User not found."
        });
    }

    var currentAdminId = _userManager.GetUserId(User);

    // Prevent an Admin from accidentally removing their own Admin role.
    if (user.Id == currentAdminId &&
        !string.Equals(
            request.Role,
            "Admin",
            StringComparison.OrdinalIgnoreCase))
    {
        return BadRequest(new
        {
            message = "You cannot remove your own Admin role."
        });
    }

    var existingRoles = await _userManager.GetRolesAsync(user);

    if (existingRoles.Count == 1 &&
        existingRoles.Contains(
            request.Role,
            StringComparer.OrdinalIgnoreCase))
    {
        return Ok(new
        {
            message = "User already has this role."
        });
    }

    // Prevent removing the last Admin account.
    if (existingRoles.Contains("Admin") &&
        !request.Role.Equals(
            "Admin",
            StringComparison.OrdinalIgnoreCase))
    {
        var adminUsers = await _userManager.GetUsersInRoleAsync("Admin");

        if (adminUsers.Count <= 1)
        {
            return BadRequest(new
            {
                message = "Cannot remove the last Admin account."
            });
        }
    }

    if (existingRoles.Any())
    {
        var removeResult = await _userManager.RemoveFromRolesAsync(
            user,
            existingRoles
        );

        if (!removeResult.Succeeded)
        {
            return BadRequest(new
            {
                message = "Unable to remove existing roles.",
                errors = removeResult.Errors.Select(e => e.Description)
            });
        }
    }

    var addResult = await _userManager.AddToRoleAsync(
        user,
        allowedRoles.First(r =>
            r.Equals(
                request.Role,
                StringComparison.OrdinalIgnoreCase))
    );

    if (!addResult.Succeeded)
    {
        return BadRequest(new
        {
            message = "Unable to assign the new role.",
            errors = addResult.Errors.Select(e => e.Description)
        });
    }

    return Ok(new
    {
        message = "User role updated successfully.",
        userId = user.Id,
        fullName = user.FullName,
        role = request.Role
    });
}

}
