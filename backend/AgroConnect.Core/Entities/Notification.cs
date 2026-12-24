
namespace AgroConnect.Core.Entities;

public class Notification
{
    public int Id { get; set; }

    // User who receives this notification
    public string UserId { get; set; } = string.Empty;

    // Notification heading
    public string Title { get; set; } = string.Empty;

    // Notification details
    public string Message { get; set; } = string.Empty;

    // Order, ProblemReport, System, etc.
    public string Type { get; set; } = "System";

    // Read/unread status
    public bool IsRead { get; set; } = false;

    // Notification creation date
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
