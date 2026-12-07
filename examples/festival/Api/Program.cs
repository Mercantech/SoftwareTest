using Festival;
using Microsoft.EntityFrameworkCore;

const decimal ticketPrice = 350m;
const string currency = "DKK";

var builder = WebApplication.CreateBuilder(args);
var connection = builder.Configuration.GetConnectionString("Festival")
    ?? throw new InvalidOperationException("Set ConnectionStrings__Festival.");
builder.Services.AddDbContext<FestivalDb>(options => options.UseNpgsql(connection));
var app = builder.Build();

await using (var scope = app.Services.CreateAsyncScope())
{
    await scope.ServiceProvider.GetRequiredService<FestivalDb>().Database.EnsureCreatedAsync();
}

app.MapGet("/", () => Results.Ok(new { name = "Festival ticket lab", health = "/health", start = "POST /api/runs" }));
app.MapGet("/health", async (FestivalDb db) => await db.Database.CanConnectAsync()
    ? Results.Ok(new { status = "ready" })
    : Results.StatusCode(503));
app.MapPost("/api/runs", async (NewRun? input, FestivalDb db) =>
{
    var available = input?.Available ?? 1;
    if (available is < 0 or > 2)
        return Results.BadRequest(new { code = "choose_0_1_or_2_tickets" });

    var run = new FestivalRun { Id = Guid.NewGuid(), Available = available };
    db.Runs.Add(run);
    await db.SaveChangesAsync();
    return Results.Created($"/api/runs/{run.Id}", new { runId = run.Id, available, unitPrice = ticketPrice, currency });
});

var runs = app.MapGroup("/api/runs/{runId:guid}");
runs.MapGet("", async (Guid runId, FestivalDb db) =>
{
    var result = await db.Runs.Where(r => r.Id == runId)
        .Select(r => new { runId = r.Id, available = r.Available, unitPrice = ticketPrice, currency })
        .SingleOrDefaultAsync();
    return result is null ? Results.NotFound() : Results.Ok(result);
});

runs.MapPost("/reservations", async (Guid runId, HttpRequest request, FestivalDb db) =>
{
    var guest = request.Headers["X-Guest"].ToString();
    if (guest is not ("Alma" or "Noah"))
        return Results.BadRequest(new { code = "choose_alma_or_noah" });

    await using var tx = await db.Database.BeginTransactionAsync();
    // PostgreSQL rechecks this condition after a competing writer releases the row.
    var changed = await db.Runs.Where(run => run.Id == runId && run.Available > 0)
        .ExecuteUpdateAsync(set => set.SetProperty(run => run.Available, run => run.Available - 1));
    if (changed == 0)
        return await db.Runs.AnyAsync(run => run.Id == runId)
            ? Results.Conflict(new { code = "sold_out", available = 0 })
            : Results.NotFound();

    var reservation = new Reservation
    {
        Id = Guid.NewGuid(), RunId = runId, Guest = guest, Quantity = 1, Amount = ticketPrice, Currency = currency
    };
    db.Reservations.Add(reservation);
    await db.SaveChangesAsync();
    var available = await db.Runs.Where(r => r.Id == runId).Select(r => r.Available).SingleAsync();
    await tx.CommitAsync();
    return Results.Created($"/api/runs/{runId}/reservations/{reservation.Id}",
        new { reservationId = reservation.Id, guest, status = "reserved", available });
});

var reservations = runs.MapGroup("/reservations/{reservationId:guid}");
reservations.AddEndpointFilter(async (context, next) =>
{
    var http = context.HttpContext;
    var runId = Guid.Parse((string)http.Request.RouteValues["runId"]!);
    var reservationId = Guid.Parse((string)http.Request.RouteValues["reservationId"]!);
    var db = http.RequestServices.GetRequiredService<FestivalDb>();
    var reservation = await db.Reservations.AsNoTracking().SingleOrDefaultAsync(r => r.Id == reservationId && r.RunId == runId);
    if (reservation is null) return Results.NotFound(new { code = "reservation_not_found" });
    if (reservation.Guest != http.Request.Headers["X-Guest"].ToString())
        return Results.Json(new { code = "wrong_guest" }, statusCode: 403);
    http.Items["reservation"] = reservation;
    return await next(context);
});

reservations.MapGet("", (HttpContext http) =>
{
    var reservation = (Reservation)http.Items["reservation"]!;
    return Results.Ok(new { reservationId = reservation.Id, reservation.Guest,
        status = reservation.ConfirmedAt is null ? "reserved" : "confirmed" });
});
reservations.MapPost("/confirm", async (Guid reservationId, FestivalDb db) =>
{
    await db.Reservations.Where(r => r.Id == reservationId && r.ConfirmedAt == null)
        .ExecuteUpdateAsync(set => set.SetProperty(r => r.ConfirmedAt, DateTime.UtcNow));
    return Results.Ok(new { reservationId, status = "confirmed" });
});
reservations.MapGet("/receipt", (HttpContext http) =>
{
    var reservation = (Reservation)http.Items["reservation"]!;
    if (reservation.ConfirmedAt is null)
        return Results.Conflict(new { code = "pending_confirmation" });
    return Results.Ok(new { reservationId = reservation.Id, reservation.Guest, reservation.Quantity, reservation.Amount, reservation.Currency });
});

app.Run();
