using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs;

public record UserResponse(Guid Id, string FullName, string Email, string Role, DateTime CreatedAt, DateTime UpdatedAt);
public class CreateUserRequest
{
    [Required, StringLength(100, MinimumLength = 2)] public string FullName { get; set; } = string.Empty;
    [Required, EmailAddress, StringLength(150)] public string Email { get; set; } = string.Empty;
    [Required, MinLength(8)] public string Password { get; set; } = string.Empty;
    [Required, RegularExpression("Admin|Member")] public string Role { get; set; } = "Member";
}
public class UpdateUserRequest
{
    [Required, StringLength(100, MinimumLength = 2)] public string FullName { get; set; } = string.Empty;
    [Required, EmailAddress, StringLength(150)] public string Email { get; set; } = string.Empty;
    [RegularExpression("Admin|Member")] public string Role { get; set; } = "Member";
    [MinLength(8)] public string? Password { get; set; }
}