using System.ComponentModel.DataAnnotations;

namespace AgroConnect.Application.DTOs.ProblemReports;

public class CreateProblemReportRequest
{
    [Required(ErrorMessage = "Crop name is required.")]
    [StringLength(150, ErrorMessage = "Crop name cannot exceed 150 characters.")]
    public string CropName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Problem description is required.")]
    [StringLength(2000, ErrorMessage = "Description cannot exceed 2000 characters.")]
    public string Description { get; set; } = string.Empty;
}