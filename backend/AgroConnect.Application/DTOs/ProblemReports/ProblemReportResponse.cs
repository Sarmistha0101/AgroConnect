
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

    public string Status { get; set; } = "Pending";

    public DateTime CreatedAt { get; set; }

    // Linked AI crop disease prediction details
    public int? CropDiseasePredictionId { get; set; }

    public string? PredictedDisease { get; set; }

    public double? Confidence { get; set; }

    public double? PredictionMargin { get; set; }

    public bool? NeedsExpertReview { get; set; }

    public string? WarningMessage { get; set; }

    public string? TopPredictionsJson { get; set; }
}
