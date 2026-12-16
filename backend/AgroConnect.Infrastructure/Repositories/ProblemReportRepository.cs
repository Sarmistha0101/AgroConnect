
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class ProblemReportRepository : IProblemReportRepository
{
    private readonly ApplicationDbContext _context;

    public ProblemReportRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Create a new problem report
    public async Task<ProblemReport> AddAsync(
        ProblemReport problemReport)
    {
        await _context.ProblemReports.AddAsync(problemReport);
        await _context.SaveChangesAsync();

        return problemReport;
    }

    // Get all problem reports with AI prediction details
    public async Task<IEnumerable<ProblemReport>> GetAllAsync()
    {
        return await _context.ProblemReports
            .Include(p => p.CropDiseasePrediction)
            .AsNoTracking()
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
    }

    // Get a problem report by ID with AI prediction details
    public async Task<ProblemReport?> GetByIdAsync(int id)
    {
        return await _context.ProblemReports
            .Include(p => p.CropDiseasePrediction)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    // Get reports submitted by a specific farmer
    public async Task<IEnumerable<ProblemReport>> GetByFarmerIdAsync(
        string farmerId)
    {
        return await _context.ProblemReports
            .Include(p => p.CropDiseasePrediction)
            .AsNoTracking()
            .Where(p => p.FarmerId == farmerId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
    }

    // Get reports assigned to a specific expert
    public async Task<IEnumerable<ProblemReport>> GetByExpertIdAsync(
        string expertId)
    {
        return await _context.ProblemReports
            .Include(p => p.CropDiseasePrediction)
            .AsNoTracking()
            .Where(p => p.ExpertId == expertId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
    }

    // Update a problem report
    public async Task<ProblemReport?> UpdateAsync(
        ProblemReport problemReport)
    {
        var existingReport = await _context.ProblemReports
            .FirstOrDefaultAsync(p => p.Id == problemReport.Id);

        if (existingReport == null)
        {
            return null;
        }

        existingReport.ExpertId = problemReport.ExpertId;
        existingReport.ExpertResponse = problemReport.ExpertResponse;
        existingReport.Status = problemReport.Status;

        await _context.SaveChangesAsync();

        return existingReport;
    }
}
