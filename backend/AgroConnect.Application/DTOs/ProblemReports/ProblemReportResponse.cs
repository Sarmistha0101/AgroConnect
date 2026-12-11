namespace AgroConnect.Application.DTOs.ProblemReports;

public class ProblemReportResponse
{
    public int Id { get; set; }

    public string FarmerId { get; set; } = string.Empty;

    public string CropName { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string? ImageUrl { get; set; }

    public string? ExpertId { get; set; }

    public string? ExpertResponse { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}