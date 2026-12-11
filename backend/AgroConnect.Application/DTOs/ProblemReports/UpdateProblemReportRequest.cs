using System.ComponentModel.DataAnnotations;

namespace AgroConnect.Application.DTOs.ProblemReports;

public class UpdateProblemReportRequest
{
    [Required(ErrorMessage = "Expert response is required.")]
    [StringLength(2000, ErrorMessage = "Response cannot exceed 2000 characters.")]
    public string ExpertResponse { get; set; } = string.Empty;

    [Required(ErrorMessage = "Status is required.")]
    public string Status { get; set; } = string.Empty;
}