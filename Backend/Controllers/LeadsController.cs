using Backend.DTOs;
using Backend.Helpers;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController, Route("api/leads")]
public class LeadsController(ILeadService leads) : ControllerBase
{
    [AllowAnonymous, HttpPost]
    public async Task<ActionResult<LeadResponse>> Create(CreateLeadRequest request) { var lead = await leads.CreateAsync(request); return CreatedAtAction(nameof(Get), new { id = lead.Id }, lead); }

    [Authorize, HttpGet]
    public async Task<ActionResult<PagedResponse<LeadResponse>>> List([FromQuery] LeadFilter filter) => Ok(await leads.ListAsync(filter, CurrentUser.Id(User), CurrentUser.IsAdmin(User)));

    [Authorize, HttpGet("{id:guid}")]
    public async Task<ActionResult<LeadResponse>> Get(Guid id) => await leads.GetAsync(id, CurrentUser.Id(User), CurrentUser.IsAdmin(User)) is { } lead ? Ok(lead) : NotFound();

    [Authorize, HttpPut("{id:guid}")]
    public async Task<ActionResult<LeadResponse>> Update(Guid id, UpdateLeadRequest request) => await leads.UpdateAsync(id, request, CurrentUser.Id(User), CurrentUser.IsAdmin(User)) is { } lead ? Ok(lead) : NotFound();

    [Authorize, HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id) => await leads.DeleteAsync(id, CurrentUser.Id(User), CurrentUser.IsAdmin(User)) ? NoContent() : NotFound();

    [Authorize(Roles = "Admin"), HttpPatch("{id:guid}/assign")]
    public async Task<IActionResult> Assign(Guid id, AssignLeadRequest request) => await leads.AssignAsync(id, request.AssignedUserId, CurrentUser.Id(User)) ? NoContent() : NotFound();

    [Authorize, HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> Status(Guid id, StatusRequest request) => await leads.StatusAsync(id, request.Status, CurrentUser.Id(User), CurrentUser.IsAdmin(User)) ? NoContent() : NotFound();

    [Authorize, HttpGet("{id:guid}/notes")]
    public async Task<ActionResult<List<NoteResponse>>> Notes(Guid id) => await leads.NotesAsync(id, CurrentUser.Id(User), CurrentUser.IsAdmin(User)) is { } notes ? Ok(notes) : NotFound();

    [Authorize, HttpPost("{id:guid}/notes")]
    public async Task<ActionResult<NoteResponse>> AddNote(Guid id, CreateNoteRequest request) => await leads.AddNoteAsync(id, request.Note, CurrentUser.Id(User), CurrentUser.IsAdmin(User)) is { } note ? CreatedAtAction(nameof(Notes), new { id }, note) : NotFound();

    [Authorize, HttpGet("{id:guid}/activities")]
    public async Task<ActionResult<List<ActivityResponse>>> Activities(Guid id) => await leads.ActivitiesAsync(id, CurrentUser.Id(User), CurrentUser.IsAdmin(User)) is { } activities ? Ok(activities) : NotFound();
}