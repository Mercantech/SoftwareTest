using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Festival;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using NUnit.Framework;

namespace Festival.Tests;

public sealed class ReservationTests
{
    private static readonly Uri Api = new(Environment.GetEnvironmentVariable("FESTIVAL_BASE_URL")
        ?? "http://localhost:5088");
    private static readonly string Database = Environment.GetEnvironmentVariable("ConnectionStrings__Festival")
        ?? throw new InvalidOperationException("Run the integration service with Docker Compose.");

    [Test]
    public async Task OverlappingReservations_OneTicket_StoresOnlyTheWinner()
    {
        using var alma = new HttpClient { BaseAddress = Api };
        using var noah = new HttpClient { BaseAddress = Api };
        alma.DefaultRequestHeaders.Add("X-Guest", "Alma");
        noah.DefaultRequestHeaders.Add("X-Guest", "Noah");

        using var fresh = await alma.PostAsJsonAsync("/api/runs", new { available = 1 });
        Assert.That(fresh.StatusCode, Is.EqualTo(HttpStatusCode.Created));
        var runId = (await fresh.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("runId").GetGuid();
        var path = $"/api/runs/{runId}/reservations";

        // Hold the ticket row until PostgreSQL can see BOTH independent API writers waiting.
        await using var gate = new NpgsqlConnection(Database);
        await gate.OpenAsync();
        await using var tx = await gate.BeginTransactionAsync();
        await using var lockRow = new NpgsqlCommand("""SELECT "Id" FROM "Runs" WHERE "Id" = @id FOR UPDATE""", gate, tx);
        lockRow.Parameters.AddWithValue("id", runId);
        await lockRow.ExecuteScalarAsync();
        var fromAlma = alma.PostAsync(path, null);
        var fromNoah = noah.PostAsync(path, null);
        try
        {
            await WaitForBothWriters(gate.ProcessID);
        }
        finally
        {
            await tx.CommitAsync();
        }

        using var almaResult = await fromAlma;
        using var noahResult = await fromNoah;
        Assert.That(new[] { almaResult.StatusCode, noahResult.StatusCode },
            Is.EquivalentTo(new[] { HttpStatusCode.Created, HttpStatusCode.Conflict }));
        var almaWon = almaResult.StatusCode == HttpStatusCode.Created;
        var winner = await (almaWon ? almaResult : noahResult).Content.ReadFromJsonAsync<JsonElement>();
        var loser = await (almaWon ? noahResult : almaResult).Content.ReadFromJsonAsync<JsonElement>();
        Assert.That(loser.GetProperty("code").GetString(), Is.EqualTo("sold_out"));

        // Read committed rows from a new context and connection, independently of the HTTP result.
        var options = new DbContextOptionsBuilder<FestivalDb>().UseNpgsql(Database).Options;
        await using var audit = new FestivalDb(options);
        var run = await audit.Runs.AsNoTracking().SingleAsync(r => r.Id == runId);
        var stored = await audit.Reservations.AsNoTracking().Where(r => r.RunId == runId).ToListAsync();
        Assert.That(stored, Has.Count.EqualTo(1));
        Assert.Multiple(() =>
        {
            Assert.That(run.Available, Is.Zero);
            Assert.That(stored[0].Id, Is.EqualTo(winner.GetProperty("reservationId").GetGuid()));
            Assert.That(stored[0].Guest, Is.EqualTo(almaWon ? "Alma" : "Noah"));
            Assert.That(stored[0].ConfirmedAt, Is.Null);
        });
        TestContext.Out.WriteLine($"Winner: {stored[0].Guest}. HTTP 201 + 409. Database: one reservation, zero available, no receipt yet.");
    }

    private static async Task WaitForBothWriters(int gatePid)
    {
        // A waiter may queue behind the first writer rather than directly behind our test lock.
        const string sql = """
            WITH RECURSIVE blocked(pid) AS (
                SELECT @gate
                UNION
                SELECT a.pid FROM pg_stat_activity a
                JOIN blocked b ON b.pid = ANY(pg_blocking_pids(a.pid))
            )
            SELECT count(*) FROM blocked WHERE pid <> @gate
            """;
        await using var observer = new NpgsqlConnection(Database);
        await observer.OpenAsync();
        await using var cmd = new NpgsqlCommand(sql, observer);
        cmd.Parameters.AddWithValue("gate", gatePid);
        var timer = Stopwatch.StartNew();
        while (timer.Elapsed < TimeSpan.FromSeconds(20))
        {
            if (Convert.ToInt64(await cmd.ExecuteScalarAsync()) >= 2) return;
            await Task.Delay(25);
        }
        Assert.Fail("PostgreSQL never observed two writers waiting on this run. Concurrency was not demonstrated.");
    }
}
