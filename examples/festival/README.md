# Festivalens sidste billet · The last festival ticket

[Dansk](#dansk) · [English](#english) · [GitHub Actions](https://github.com/Mercantech/SoftwareTest/actions/workflows/festival.yml)

## Dansk

**Målet** er at følge én billet til 350 DKK fra reservation til kvittering. Alma reserverer, Noah møder udsolgt, og først efter Almas bekræftelse kan hun hente sin kvittering. En separat test lader gæsterne konkurrere om den samme billet i PostgreSQL.

### Kør mod det hostede API

Pak labben ud. Vælg **Open Collection** i Bruno Desktop, åbn mappen `bruno`, og vælg **No Environment** for at bruge `https://testing.mercantec.tech`.

- **Grundforløbet** ligger i collectionens rod. Send kald 01–07 i rækkefølge for at følge den sidste billet.
- **Det avancerede forløb** ligger i undermappen `advanced`. Højreklik på mappen, og vælg **Run**. Forløbet opretter et separat salg med to billetter og gemmer hver gæsts reservations-id. Følg med i, hvad der sker, når en bekræftelse sendes igen, og se efter, at hver kvittering tilhører den rette reservation.
- Vælg **Run** på selve collectionen for at køre begge forløb.

Med Bruno CLI installeret kan du køre `bru run advanced` fra mappen `bruno` for det avancerede forløb eller `bru run` for hele collectionen.

### Kør lokalt med Docker

1. Start Docker med Linux-containere. Pak labben ud, og åbn en terminal i mappen med `compose.yaml`.
2. Start API og database. Vent på, at begge tjenester bliver healthy.

   ```sh
   docker compose up -d --build --wait
   ```

3. Åbn [API-status](http://localhost:5088/health). Vælg miljøet **local** i Bruno Desktop og kør det ønskede forløb.
4. Fra terminalen kan du vælge mellem det avancerede forløb i Docker, hele collectionen og NUnit-testen med to overlappende HTTP-kald.

   ```sh
   docker compose run --rm bruno run advanced --env docker
   docker compose run --rm bruno
   docker compose run --rm integration
   ```

Grundforløbet starter med et nyt `runId` og én ledig billet. Du kan vælge 0, 1 eller 2 i JSON-feltet `available` i første request, hvis du vil undersøge grænseværdier. Sæt det tilbage til 1 for at gentage grundforløbet. De øvrige elevers data ligger under deres egne run-id'er.

### Hvad viser resultatet?

| Trin | Forventet resultat |
| --- | --- |
| 01 Opret en kørsel | HTTP 201 og én ledig billet. Bruno gemmer `runId`. |
| 02 Alma reserverer | HTTP 201, nul ledige. Bruno gemmer `reservationId`. |
| 03 Noah forsøger | HTTP 409 med `sold_out`. Dette afslag er et bestået testsvar. |
| 04 Alma efterspørger kvitteringen før bekræftelse | HTTP 409 med `not_confirmed`. |
| 05 Alma bekræfter | HTTP 200 med `confirmed` og samme reservations-id. |
| 06 Alma henter kvitteringen | HTTP 200, samme reservations-id, én billet og 350 DKK. |
| 07 Noah forsøger at læse Almas kvittering | HTTP 403 med `wrong_guest`. |

**Lav en rød test.** Åbn `bruno/06 Receipt.bru`, og skift forventningen `expect(receipt.amount).to.equal(350)` til `351` som forventet beløb. Gem og kør hele collectionen igen. Kvitteringen svarer stadig HTTP 200, men testen viser `expected 350 to equal 351`. CLI afslutter med kode 1. Sæt tallet tilbage til 350 og gentag. Den samme collection indgår i repoets GitHub Actions-forløb, hvor release-kontrollen først kører, når alle tests består.

**Bevis samtidighed.** NUnit-testen bruger to HTTP-forbindelser. Den holder billetlagerets række låst, indtil PostgreSQL kan se begge kald vente, og slipper dem derefter. Alma eller Noah kan vinde. Testen sammenholder vinderens reservations-id med en ny EF Core-læsning og kontrollerer én gemt reservation, nul ledige billetter og en endnu ubekræftet handel.

I [GitHub Actions](https://github.com/Mercantech/SoftwareTest/actions/workflows/festival.yml) kan en underviser med skriveadgang vælge **Run workflow** og afkrydse **Expect DKK 351**. Denne kørsel ændrer forventningen i runnerens arbejdskopi, så den røde Bruno-test stopper release-trinnet. Kør igen uden afkrydsning for at sammenligne.

Stop med `docker compose down`. Tilføj `-v`, hvis du vil slette alle data i din lokale lab. En almindelig gentagelse kræver blot en ny kørsel i Bruno.

## English

**The goal** is to follow one DKK 350 ticket from reservation to receipt. Alma reserves it, Noah sees sold out, and Alma can read the receipt after confirming the purchase. A separate test makes both guests compete for the same PostgreSQL row.

### Run against the hosted API

Extract the lab. In Bruno Desktop, select **Open Collection**, open the `bruno` folder and choose **No Environment** to use `https://testing.mercantec.tech`.

- **The basic flow** is in the collection root. Send requests 01–07 in order to follow the last ticket.
- **The advanced flow** is in the `advanced` subfolder. Right-click the folder and choose **Run**. The flow creates a separate sale with two tickets and captures a reservation ID for each guest. Follow what happens when a confirmation is sent again and check that each receipt belongs to the correct reservation.
- Choose **Run** on the collection itself to run both flows.

With Bruno CLI installed, run `bru run advanced` from the `bruno` folder for the advanced flow or `bru run` for the whole collection.

### Run locally with Docker

1. Start Docker with Linux containers. Extract the lab and open a terminal in the folder containing `compose.yaml`.
2. Start the API and database, then wait for both services to be healthy.

   ```sh
   docker compose up -d --build --wait
   ```

3. Open the [API health check](http://localhost:5088/health). In Bruno Desktop, select the **local** environment and run your chosen flow.
4. From the terminal, choose the advanced Docker flow, the entire collection, or the NUnit test with two overlapping HTTP calls.

   ```sh
   docker compose run --rm bruno run advanced --env docker
   docker compose run --rm bruno
   docker compose run --rm integration
   ```

The basic flow creates a fresh `runId` and starts with one available ticket. To explore boundaries, change the first request's JSON field `available` to 0, 1 or 2. Set it back to 1 to repeat the basic flow. Other students' data belongs to their own run IDs.

### Read the result

| Step | Expected result |
| --- | --- |
| 01 Create run | HTTP 201 and one available ticket. Bruno stores the `runId`. |
| 02 Alma reserves | HTTP 201 and zero available. Bruno stores the `reservationId`. |
| 03 Noah tries | HTTP 409 with `sold_out`. This rejection is a passing test result. |
| 04 Alma requests the receipt before confirming | HTTP 409 with `not_confirmed`. |
| 05 Alma confirms | HTTP 200 with `confirmed` and the same reservation ID. |
| 06 Alma reads the receipt | HTTP 200, the same reservation ID, one ticket and DKK 350. |
| 07 Noah tries to read Alma's receipt | HTTP 403 with `wrong_guest`. |

**Make a test fail.** Open `bruno/06 Receipt.bru` and change the expected amount in `expect(receipt.amount).to.equal(350)` to `351`. Save and rerun the collection. The receipt still returns HTTP 200, while the test reports `expected 350 to equal 351`. The CLI exits with code 1. Put back 350 and rerun. The repository's GitHub Actions workflow runs the same collection and allows the release check to proceed when all tests pass.

**Prove concurrency.** The NUnit test uses two HTTP connections. It holds the inventory row until PostgreSQL can observe both requests waiting, then releases the lock. Either guest can win. The test compares the winner's reservation ID with a new EF Core read and checks that one reservation exists, no tickets remain and the purchase is still unconfirmed.

In [GitHub Actions](https://github.com/Mercantech/SoftwareTest/actions/workflows/festival.yml), an instructor with write access can choose **Run workflow** and check **Expect DKK 351**. This changes the assertion in the runner's working copy, so the failing Bruno test blocks the release job. Run again with the box cleared for comparison.

Stop with `docker compose down`. Add `-v` to erase all data from your local lab. Rerunning the Bruno collection creates a fresh dataset without that step.

---

**Lokal opsætning / Local setup.** API'et lytter kun på localhost. `X-Guest: Alma` og `X-Guest: Noah` vælger en fiktiv gæst. PostgreSQL er kun tilgængelig på Compose-nettet. / The API binds to localhost. `X-Guest` selects a fictional classroom identity. PostgreSQL is reachable inside the Compose project. To use a different local port, set `FESTIVAL_PORT` and update `baseUrl` in Bruno's **local** environment. The **docker** environment uses the internal service address.
