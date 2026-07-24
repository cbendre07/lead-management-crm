namespace Backend.Models;

public class LeadNote
{
    public Guid Id { get; set; }
    public Guid LeadId { get; set; }
    public string Note { get; set; } = string.Empty;
    public Guid CreatedByUserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public Lead Lead { get; set; } = null!;
    public User CreatedByUser { get; set; } = null!;
}