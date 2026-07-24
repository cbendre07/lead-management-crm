using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories;

public interface IUserRepository { Task<User?> GetAsync(Guid id); Task<User?> GetByEmailAsync(string email); Task<List<User>> ListAsync(); Task AddAsync(User user); void Remove(User user); Task<bool> EmailExistsAsync(string email, Guid? excluding = null); Task SaveAsync(); }
public class UserRepository(AppDbContext db) : IUserRepository
{
    public Task<User?> GetAsync(Guid id) => db.Users.FindAsync(id).AsTask();
    public Task<User?> GetByEmailAsync(string email) => db.Users.SingleOrDefaultAsync(x => x.Email == email);
    public Task<List<User>> ListAsync() => db.Users.AsNoTracking().OrderBy(x => x.FullName).ToListAsync();
    public Task AddAsync(User user) => db.Users.AddAsync(user).AsTask();
    public void Remove(User user) => db.Users.Remove(user);
    public Task<bool> EmailExistsAsync(string email, Guid? excluding = null) => db.Users.AnyAsync(x => x.Email == email && (!excluding.HasValue || x.Id != excluding));
    public Task SaveAsync() => db.SaveChangesAsync();
}
public interface ILeadRepository
{
    Task<Lead?> GetAsync(Guid id); IQueryable<Lead> Query(); Task AddAsync(Lead lead); void Remove(Lead lead); Task SaveAsync(); Task AddNoteAsync(LeadNote note); Task<List<LeadNote>> NotesAsync(Guid leadId); Task<List<LeadActivity>> ActivitiesAsync(Guid leadId); Task AddActivityAsync(LeadActivity activity);
}
public class LeadRepository(AppDbContext db) : ILeadRepository
{
    public Task<Lead?> GetAsync(Guid id) => db.Leads.Include(x => x.AssignedUser).SingleOrDefaultAsync(x => x.Id == id);
    public IQueryable<Lead> Query() => db.Leads.AsNoTracking().Include(x => x.AssignedUser);
    public Task AddAsync(Lead lead) => db.Leads.AddAsync(lead).AsTask();
    public void Remove(Lead lead) => db.Leads.Remove(lead);
    public Task SaveAsync() => db.SaveChangesAsync();
    public Task AddNoteAsync(LeadNote note) => db.LeadNotes.AddAsync(note).AsTask();
    public Task<List<LeadNote>> NotesAsync(Guid leadId) => db.LeadNotes.AsNoTracking().Where(x => x.LeadId == leadId).OrderByDescending(x => x.CreatedAt).ToListAsync();
    public Task<List<LeadActivity>> ActivitiesAsync(Guid leadId) => db.LeadActivities.AsNoTracking().Where(x => x.LeadId == leadId).OrderByDescending(x => x.CreatedAt).ToListAsync();
    public Task AddActivityAsync(LeadActivity activity) => db.LeadActivities.AddAsync(activity).AsTask();
}