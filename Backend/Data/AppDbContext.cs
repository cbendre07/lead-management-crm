using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Backend.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Lead> Leads => Set<Lead>();
    public DbSet<LeadNote> LeadNotes => Set<LeadNote>();
    public DbSet<LeadActivity> LeadActivities => Set<LeadActivity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var utcDateTimeConverter = new ValueConverter<DateTime, DateTime>(
            value => DateTime.SpecifyKind(value.ToUniversalTime(), DateTimeKind.Unspecified),
            value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
        modelBuilder.Entity<User>(e => { e.ToTable("users"); e.HasKey(x => x.Id); e.Property(x => x.Id).HasColumnName("id"); e.Property(x => x.FullName).HasColumnName("fullname").HasMaxLength(100).IsRequired(); e.Property(x => x.Email).HasColumnName("email").HasMaxLength(150).IsRequired(); e.Property(x => x.PasswordHash).HasColumnName("passwordhash").IsRequired(); e.Property(x => x.Role).HasColumnName("role").HasMaxLength(20).IsRequired(); e.Property(x => x.CreatedAt).HasColumnName("createdat").HasColumnType("timestamp without time zone").HasConversion(utcDateTimeConverter); e.Property(x => x.UpdatedAt).HasColumnName("updatedat").HasColumnType("timestamp without time zone").HasConversion(utcDateTimeConverter); e.HasIndex(x => x.Email).HasDatabaseName("ix_users_email"); });
        modelBuilder.Entity<Lead>(e => { e.ToTable("leads"); e.HasKey(x => x.Id); e.Property(x => x.Id).HasColumnName("id"); e.Property(x => x.FirstName).HasColumnName("firstname").HasMaxLength(100).IsRequired(); e.Property(x => x.LastName).HasColumnName("lastname").HasMaxLength(100); e.Property(x => x.Email).HasColumnName("email").HasMaxLength(150).IsRequired(); e.Property(x => x.Phone).HasColumnName("phone").HasMaxLength(20); e.Property(x => x.Company).HasColumnName("company").HasMaxLength(150); e.Property(x => x.Message).HasColumnName("message"); e.Property(x => x.Status).HasColumnName("status").HasMaxLength(30).IsRequired(); e.Property(x => x.AssignedUserId).HasColumnName("assigneduserid"); e.Property(x => x.CreatedAt).HasColumnName("createdat").HasColumnType("timestamp without time zone").HasConversion(utcDateTimeConverter); e.Property(x => x.UpdatedAt).HasColumnName("updatedat").HasColumnType("timestamp without time zone").HasConversion(utcDateTimeConverter); e.HasIndex(x => x.Email).HasDatabaseName("ix_leads_email"); e.HasIndex(x => x.Status).HasDatabaseName("ix_leads_status"); e.HasIndex(x => x.AssignedUserId).HasDatabaseName("ix_leads_assigneduser"); e.HasOne(x => x.AssignedUser).WithMany(x => x.AssignedLeads).HasForeignKey(x => x.AssignedUserId).OnDelete(DeleteBehavior.SetNull); });
        modelBuilder.Entity<LeadNote>(e => { e.ToTable("leadnotes"); e.HasKey(x => x.Id); e.Property(x => x.Id).HasColumnName("id"); e.Property(x => x.LeadId).HasColumnName("leadid"); e.Property(x => x.Note).HasColumnName("note").IsRequired(); e.Property(x => x.CreatedByUserId).HasColumnName("createdbyuserid"); e.Property(x => x.CreatedAt).HasColumnName("createdat").HasColumnType("timestamp without time zone").HasConversion(utcDateTimeConverter); e.HasIndex(x => x.LeadId).HasDatabaseName("ix_leadnotes_lead"); e.HasOne(x => x.Lead).WithMany(x => x.Notes).HasForeignKey(x => x.LeadId).OnDelete(DeleteBehavior.Cascade); e.HasOne(x => x.CreatedByUser).WithMany(x => x.Notes).HasForeignKey(x => x.CreatedByUserId).OnDelete(DeleteBehavior.Restrict); });
        modelBuilder.Entity<LeadActivity>(e => { e.ToTable("leadactivities"); e.HasKey(x => x.Id); e.Property(x => x.Id).HasColumnName("id"); e.Property(x => x.LeadId).HasColumnName("leadid"); e.Property(x => x.Action).HasColumnName("action").HasMaxLength(100).IsRequired(); e.Property(x => x.Description).HasColumnName("description"); e.Property(x => x.PerformedByUserId).HasColumnName("performedbyuserid"); e.Property(x => x.CreatedAt).HasColumnName("createdat").HasColumnType("timestamp without time zone").HasConversion(utcDateTimeConverter); e.HasIndex(x => x.LeadId).HasDatabaseName("ix_leadactivities_lead"); e.HasOne(x => x.Lead).WithMany(x => x.Activities).HasForeignKey(x => x.LeadId).OnDelete(DeleteBehavior.Cascade); e.HasOne(x => x.PerformedByUser).WithMany(x => x.Activities).HasForeignKey(x => x.PerformedByUserId).OnDelete(DeleteBehavior.Restrict); });
    }
}