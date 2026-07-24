using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs;

public record LoginRequest([Required, EmailAddress] string Email, [Required] string Password);
public record LoginResponse(string Token, DateTime ExpiresAt, Guid UserId, string Email, string Role);