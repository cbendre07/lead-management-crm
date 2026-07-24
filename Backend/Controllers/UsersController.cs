using Backend.DTOs;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController, Route("api/users"), Authorize(Roles = "Admin")]
public class UsersController(IUserService users) : ControllerBase
{
    [HttpGet] public async Task<ActionResult<List<UserResponse>>> List() => Ok(await users.ListAsync());
    [HttpGet("{id:guid}")] public async Task<ActionResult<UserResponse>> Get(Guid id) => await users.GetAsync(id) is { } user ? Ok(user) : NotFound();
    [HttpPost] public async Task<ActionResult<UserResponse>> Create(CreateUserRequest request) { var user = await users.CreateAsync(request); return CreatedAtAction(nameof(Get), new { id = user.Id }, user); }
    [HttpPut("{id:guid}")] public async Task<ActionResult<UserResponse>> Update(Guid id, UpdateUserRequest request) => await users.UpdateAsync(id, request) is { } user ? Ok(user) : NotFound();
    [HttpDelete("{id:guid}")] public async Task<IActionResult> Delete(Guid id) => await users.DeleteAsync(id) ? NoContent() : NotFound();
}