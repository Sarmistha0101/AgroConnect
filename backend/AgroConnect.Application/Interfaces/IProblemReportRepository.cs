using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface IProblemReportRepository
{
    // Create a new problem report
    Task<ProblemReport> AddAsync(ProblemReport problemReport);

    // Get all problem reports
    Task<IEnumerable<ProblemReport>> GetAllAsync();

    // Get a problem report by ID
    Task<ProblemReport?> GetByIdAsync(int id);

    // Get reports submitted by a specific farmer
    Task<IEnumerable<ProblemReport>> GetByFarmerIdAsync(
        string farmerId);

    // Get reports assigned to a specific expert
    Task<IEnumerable<ProblemReport>> GetByExpertIdAsync(
        string expertId);

    // Update a problem report
    Task<ProblemReport?> UpdateAsync(
        ProblemReport problemReport);
}