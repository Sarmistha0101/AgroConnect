
namespace AgroConnect.Core.Entities;

public class ProblemReport
{
    public int Id { get; set; }

    // Farmer who submitted the problem
    public string FarmerId { get; set; } = string.Empty;

    // Crop affected by the problem
    public string CropName { get; set; } = string.Empty;

    // Description of the farming problem
    public string Description { get; set; } = string.Empty;

    // Optional image showing the problem
    public string? ImageUrl { get; set; }

    // Optional link to an AI crop disease prediction
    // Null for ordinary farming problem reports
    public int? CropDiseasePredictionId { get; set; }

    public CropDiseasePrediction? CropDiseasePrediction { get; set; }

    // Expert assigned to handle the report
    public string? ExpertId { get; set; }

    // Advice provided by the agricultural expert
    public string? ExpertResponse { get; set; }

    // Pending, InProgress, Resolved
    public string Status { get; set; } = "Pending";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
