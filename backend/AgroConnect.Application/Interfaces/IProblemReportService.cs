using AgroConnect.Application.DTOs.ProblemReports;

namespace AgroConnect.Application.Interfaces;

public interface IProblemReportService
{
    // Farmer submits a new problem report
    Task<ProblemReportResponse> CreateAsync(
        CreateProblemReportRequest request,
        string farmerId);

    // Get all problem reports
    Task<IEnumerable<ProblemReportResponse>> GetAllAsync();

    // Get a specific problem report
    Task<ProblemReportResponse?> GetByIdAsync(int id);

    // Get reports submitted by a farmer
    Task<IEnumerable<ProblemReportResponse>> GetMyReportsAsync(
        string farmerId);

    // Get reports available to or assigned to an expert
    Task<IEnumerable<ProblemReportResponse>> GetExpertReportsAsync(
        string expertId);

    // Expert responds to a report and updates its status
    Task<ProblemReportResponse?> UpdateAsync(
        int id,
        UpdateProblemReportRequest request,
        string expertId);

        Task<ProblemReportResponse?> UpdateImageAsync(
    int id,
    string imageUrl,
    string farmerId);

    Task<ProblemReportResponse?> CreateAiReviewAsync(
    int predictionId,
    string farmerId);
}