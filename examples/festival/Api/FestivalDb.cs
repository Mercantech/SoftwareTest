using Microsoft.EntityFrameworkCore;

namespace Festival;

public sealed class FestivalDb(DbContextOptions<FestivalDb> options) : DbContext(options)
{
    public DbSet<FestivalRun> Runs => Set<FestivalRun>();
    public DbSet<Reservation> Reservations => Set<Reservation>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<FestivalRun>().ToTable("Runs", table =>
            table.HasCheckConstraint("available_nonnegative", "\"Available\" >= 0"));
        model.Entity<Reservation>().HasOne<FestivalRun>().WithMany()
            .HasForeignKey(reservation => reservation.RunId);
    }
}

public sealed class FestivalRun
{
    public Guid Id { get; set; }
    public int Available { get; set; }
}

public sealed class Reservation
{
    public Guid Id { get; set; }
    public Guid RunId { get; set; }
    public required string Guest { get; set; }
    public int Quantity { get; set; }
    public decimal Amount { get; set; }
    public required string Currency { get; set; }
    public DateTime? ConfirmedAt { get; set; }
}

public sealed record NewRun(int Available = 1);
