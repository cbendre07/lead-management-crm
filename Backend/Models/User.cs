namespace Backend.Models;

public class User
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public ICollection<Lead> AssignedLeads { get; set; } = [];
    public ICollection<LeadNote> Notes { get; set; } = [];
    public ICollection<LeadActivity> Activities { get; set; } = [];
}