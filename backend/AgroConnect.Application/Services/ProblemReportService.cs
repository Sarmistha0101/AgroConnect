using AgroConnect.Application.DTOs.ProblemReports;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class ProblemReportService : IProblemReportService
{
    private readonly IProblemReportRepository _problemReportRepository;

    public ProblemReportService(
        IProblemReportRepository problemReportRepository)
    {
        _problemReportRepository = problemReportRepository;
    }

    // Farmer submits a new problem report
    public async Task<ProblemReportResponse> CreateAsync(
        CreateProblemReportRequest request,
        string farmerId)
    {
        var problemReport = new ProblemReport
        {
            FarmerId = farmerId,
            CropName = request.CropName.Trim(),
            Description = request.Description.Trim(),
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        var createdReport =
            await _problemReportRepository.AddAsync(problemReport);

        return MapToResponse(createdReport);
    }

    // Get all problem reports
    public async Task<IEnumerable<ProblemReportResponse>> GetAllAsync()
    {
        var reports = await _problemReportRepository.GetAllAsync();

        return reports.Select(MapToResponse);
    }

    // Get a problem report by ID
    public async Task<ProblemReportResponse?> GetByIdAsync(int id)
    {
        var report = await _problemReportRepository.GetByIdAsync(id);

        return report == null ? null : MapToResponse(report);
    }

    // Get reports submitted by a farmer
    public async Task<IEnumerable<ProblemReportResponse>> GetMyReportsAsync(
        string farmerId)
    {
        var reports =
            await _problemReportRepository.GetByFarmerIdAsync(farmerId);

        return reports.Select(MapToResponse);
    }

    // Get reports available to or assigned to an expert
    public async Task<IEnumerable<ProblemReportResponse>>
        GetExpertReportsAsync(string expertId)
    {
        var reports = await _problemReportRepository.GetAllAsync();

        return reports.Where(report =>
            report.ExpertId == null ||
            report.ExpertId == expertId)
            .Select(MapToResponse);
    }

    // Expert responds to a report and updates its status
    public async Task<ProblemReportResponse?> UpdateAsync(
        int id,
        UpdateProblemReportRequest request,
        string expertId)
    {
        var report =
            await _problemReportRepository.GetByIdAsync(id);
        if (report == null)
        {
            return null;
        }
        if (report.ExpertId != null && report.ExpertId != expertId)
        {
            return null;
        }

        var allowedStatuses = new[]
        {
            "InProgress",
            "Resolved"
        };

        if (!allowedStatuses.Contains(request.Status))
        {
            throw new ArgumentException(
                "Invalid status. Allowed values are InProgress and Resolved.");
        }

        report.ExpertId = expertId;
        report.ExpertResponse = request.ExpertResponse.Trim();
        report.Status = request.Status;

        var updatedReport =
            await _problemReportRepository.UpdateAsync(report);

        return updatedReport == null
            ? null
            : MapToResponse(updatedReport);
    }

    // Map Entity to Response DTO
    private static ProblemReportResponse MapToResponse(
        ProblemReport report)
    {
        return new ProblemReportResponse
        {
            Id = report.Id,
            FarmerId = report.FarmerId,
            CropName = report.CropName,
            Description = report.Description,
            ImageUrl = report.ImageUrl,
            ExpertId = report.ExpertId,
            ExpertResponse = report.ExpertResponse,
            Status = report.Status,
            CreatedAt = report.CreatedAt
        };
    }
    // Farmer uploads an image for their own problem report
    public async Task<ProblemReportResponse?> UpdateImageAsync(int id, string imageUrl, string farmerId)
    {
        var report = await _problemReportRepository.GetByIdAsync(id);

        if (report == null || report.FarmerId != farmerId)
        {
            return null;
        }

        report.ImageUrl = imageUrl;

        var updatedReport = await _problemReportRepository.UpdateAsync(report);

        return updatedReport == null ? null : MapToResponse(updatedReport);
    }
}