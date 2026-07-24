namespace Backend.Models;

public class Lead
{
    public Guid Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string? LastName { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Company { get; set; }
    public string? Message { get; set; }
    public string Status { get; set; } = LeadStatuses.New;
    public Guid? AssignedUserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public User? AssignedUser { get; set; }
    public ICollection<LeadNote> Notes { get; set; } = [];
    public ICollection<LeadActivity> Activities { get; set; } = [];
}

public static class LeadStatuses
{
    public static readonly string[] All = ["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"];
    public const string New = "New";
}