
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class NotificationPreferenceRepository
    : INotificationPreferenceRepository
{
    private readonly ApplicationDbContext _context;

    public NotificationPreferenceRepository(
        ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<NotificationPreference?> GetByUserIdAsync(
        string userId)
    {
        return await _context.NotificationPreferences
            .FirstOrDefaultAsync(p => p.UserId == userId);
    }

    public async Task<NotificationPreference> AddAsync(
        NotificationPreference preference)
    {
        await _context.NotificationPreferences.AddAsync(preference);

        await _context.SaveChangesAsync();

        return preference;
    }

    public async Task UpdateAsync(
        NotificationPreference preference)
    {
        _context.NotificationPreferences.Update(preference);

        await _context.SaveChangesAsync();
    }
}
