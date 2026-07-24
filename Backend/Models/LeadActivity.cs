namespace Backend.Models;

public class LeadActivity
{
    public Guid Id { get; set; }
    public Guid LeadId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid PerformedByUserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public Lead Lead { get; set; } = null!;
    public User PerformedByUser { get; set; } = null!;
}