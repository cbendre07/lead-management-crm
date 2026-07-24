using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs;

public record LeadResponse(Guid Id, string FirstName, string? LastName, string Email, string? Phone, string? Company, string? Message, string Status, Guid? AssignedUserId, DateTime CreatedAt, DateTime UpdatedAt);
public class CreateLeadRequest
{
    [Required, StringLength(100)] public string FirstName { get; set; } = string.Empty;
    [StringLength(100)] public string? LastName { get; set; }
    [Required, EmailAddress, StringLength(150)] public string Email { get; set; } = string.Empty;
    [StringLength(20)] public string? Phone { get; set; }
    [StringLength(150)] public string? Company { get; set; }
    public string? Message { get; set; }
}
public class UpdateLeadRequest : CreateLeadRequest { }
public class AssignLeadRequest { [Required] public Guid AssignedUserId { get; set; } }
public class StatusRequest { [Required] public string Status { get; set; } = string.Empty; }
public class CreateNoteRequest { [Required, MinLength(1)] public string Note { get; set; } = string.Empty; }
public record NoteResponse(Guid Id, string Note, Guid CreatedByUserId, DateTime CreatedAt);
public record ActivityResponse(Guid Id, string Action, string? Description, Guid PerformedByUserId, DateTime CreatedAt);
public record PagedResponse<T>(int TotalRecords, int CurrentPage, int PageSize, int TotalPages, IReadOnlyCollection<T> Data);
public class LeadFilter { public int Page { get; set; } = 1; public int PageSize { get; set; } = 10; public string? Status { get; set; } public Guid? AssignedUserId { get; set; } public string? Search { get; set; } }