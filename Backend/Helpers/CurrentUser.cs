using System.Security.Claims;

namespace Backend.Helpers;

public static class CurrentUser
{
    public static Guid Id(ClaimsPrincipal user) => Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
    public static bool IsAdmin(ClaimsPrincipal user) => user.IsInRole("Admin");
}