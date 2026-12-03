import type { Lang } from '../i18n/LanguageContext'

export type LocalText = Record<Lang, string>
export const tr = (da: string, en: string): LocalText => ({ da, en })

type Chapter = {
  title: LocalText
  lead: LocalText
  concept: LocalText
  explanation: LocalText[]
  task: LocalText
  activity: LocalText[]
  evidence: LocalText
}

export const readingMaterial = {
  oversigt: {
    title: tr('Hvem får festivalens sidste billet?', 'Who gets the last festival ticket?'),
    lead: tr('Alma og Noah ser begge én ledig billet til 350 kr. på deres telefon. Et klik senere er lageret nul. Kan en af dem nu komme ind på festivalen?', 'Alma and Noah each see one ticket left for DKK 350 on their phones. One tap later the stock count is zero. Can either of them enter the festival yet?'),
    concept: tr('Ét klik giver tre forskellige slags bevis', 'One tap gives three kinds of evidence'),
    explanation: [
      tr('Når Alma trykker Reservér, beder Blazor API’et om en reservation. Begge telefoner kan have vist samme gamle lagerstatus. Derfor træffer API og database afgørelsen i det øjeblik, reservationen oprettes. Skærmbilledet alene kan ikke afgøre, hvem der vandt.', 'When Alma taps Reserve, Blazor requests a reservation from the API. Both phones may have shown the same old stock count. The API and database decide the outcome when the reservation is created. The screen alone cannot tell you who won.'),
      tr('En funktionstest sammenholder handlingen med et krav. Alma skal kunne reservere billetten. En fejltest udfordrer en antagelse. Hvad hvis Noah også forsøger, eller Alma beder om en kvittering før bekræftelsen? Et korrekt afslag er et bestået testtilfælde.', 'A functional test compares an action with a requirement. Alma should be able to reserve the ticket. A fault-oriented test challenges an assumption. What if Noah tries as well, or Alma asks for a receipt before confirmation? The correct rejection is a passing test case.'),
      tr('Vælg det mindste niveau, der kan besvare spørgsmålet. En unit test kan undersøge en ordres tilstand, en integrationstest kan bevise hvad PostgreSQL gemte, og en browser- eller brugertest kan undersøge det, gæsten ser og forstår. En kvittering hører til en gæst. Ejerskabet skal kontrolleres på serveren ved opslaget.', 'Choose the smallest test level that can answer the question. A unit test can check order state, an integration test can establish what PostgreSQL stored, and a browser or usability test can examine what a guest sees or understands. A receipt belongs to one guest. The server must check ownership when retrieving it.'),
    ],
    task: tr('Følg begge gæster', 'Follow both guests'),
    activity: [
      tr('Reservér for Alma i demoen, og stop før bekræftelsen. Skriv lagerantal, Almas status og om der findes en kvittering. Forudsig Noahs svar, og afprøv det.', 'Reserve for Alma in the demo and stop before confirmation. Record stock, Alma’s status and whether a receipt exists. Predict Noah’s response and try it.'),
      tr('Bekræft Almas køb. Forklar en makker, hvilket bevis du ville bede om for reservation, lagring og gæstens forståelse ved indgangen.', 'Confirm Alma’s purchase. Tell a partner what evidence you would need for the reservation, persistence and the guest’s understanding at the gate.'),
    ],
    evidence: tr('Du kan forklare, hvorfor lager nul og en gemt reservation stadig ikke giver Alma en kvittering. Du kan vælge en test for reglen, en test for lagringen og en test for gæstens synlige besked.', 'You can explain why zero stock and a stored reservation still do not give Alma a receipt. You can choose a test for the rule, a test for persistence and a test for the message the guest sees.'),
  },
  testplan: {
    title: tr('Skriv en testplan for den sidste billet', 'Write a test plan for the last ticket'),
    lead: tr('“Undgå dobbeltsalg” er et vigtigt krav, men det fortæller ikke en makker, hvornår testen er bestået. Gør kravet til noget, I begge kan observere.', '“Prevent double-selling” is an important requirement, but it does not tell a partner when a test passes. Turn it into something that both of you can observe.'),
    concept: tr('Fra krav til en afgørelse, der kan gentages', 'From a requirement to a repeatable verdict'),
    explanation: [
      tr('Angiv formål, startdata, handling, forventet resultat og oprydning. For hver ny kørsel opretter I et friskt salg med én ledig billet. Genbrug samme salg for Alma og Noah inden for testen. Med to forskellige salgs-ID’er kunne begge lovligt få en billet.', 'Specify purpose, starting data, action, expected result and cleanup. Start each run with a fresh sale containing one available ticket. Within that test, use the same sale for Alma and Noah. If they use different run IDs, both can legitimately obtain a ticket.'),
      tr('Giv kravet et ID og følg det til testtilfældet, udførelsen og det observerede resultat. En test er planlagt, når dens trin er skrevet. Først når I har sammenlignet det forventede med det observerede, kan I kalde den bestået. Gem run-ID og reservations-ID i rapporten.', 'Give the requirement an ID and trace it to the test case, execution and observed result. A test is planned when its steps have been written. It can only pass after you compare expected and observed behavior. Keep the run ID and reservation ID in the report.'),
      tr('Vægt risiko med både sandsynlighed og konsekvens. Dobbeltsalg kan efterlade en betalende gæst uden adgang. En langsom kvitteringsvisning kan udløse et ekstra klik. Begge fortjener et testtilfælde, men en test af den ene risiko afgør ikke den anden.', 'Weigh risk by both likelihood and impact. Double-selling can leave a paying guest without admission. A slow receipt can trigger another tap. Both deserve test cases, but testing one risk does not settle the other.'),
    ],
    task: tr('Giv din makker et testtilfælde', 'Hand a test case to a partner'),
    activity: [
      tr('Skriv testtilfældene for Alma og Noah. Sæt tal, gæst og status på forventningen. Tilføj et tredje tilfælde for kvitteringen efter bekræftelse.', 'Write the cases for Alma and Noah. Specify the count, guest and status in each expectation. Add a third case for the receipt after confirmation.'),
      tr('Lad din makker følge planen uden mundtlig hjælp. Vælg den første risiko, I vil teste før åbning, og skriv det observerede resultat ved siden af forventningen.', 'Have a partner follow the plan without verbal guidance. Choose the first risk to test before opening sales and record the actual result beside the expectation.'),
    ],
    evidence: tr('Makkeren kan afgøre, hvem der fik reservationen, hvornår lageret faldt, og hvornår kvitteringen fandtes. Risikovurderingen forklarer, hvad I tester først.', 'Your partner can decide who obtained the reservation, when stock fell and when the receipt became available. Your risk assessment explains what to test first.'),
  },
  metodikker: {
    title: tr('To fejl kræver to testmetoder', 'Two defects need two test techniques'),
    lead: tr('En billet kan forsvinde, fordi lagergrænsen er forkert. En kvittering kan dukke op, fordi et trin blev sprunget over. Design en lille test, der gør hver fejl synlig.', 'A ticket can disappear because a stock boundary is wrong. A receipt can appear because a step was skipped. Design a small test that makes each defect visible.'),
    concept: tr('Test en grænse og en overgang', 'Test a boundary and a transition'),
    explanation: [
      tr('Med black-box-test vælger du input ud fra kontrakten. Lageret har to ækvivalensklasser for et enkelt køb: ingen ledige og mindst én ledig. Prøv nul, én og to. Ved én kan en forkert betingelse som “mere end én” skjule den sidste billet, selv om testen med to bestod.', 'In a black-box test, select inputs from the contract. For a single ticket request, stock has two equivalence classes: none available and at least one available. Try zero, one and two. At one, a mistaken “more than one” condition can hide the final ticket even if a test with two passed.'),
      tr('Ved tilstandstest fastholder du beløbet og antallet, men varierer rækkefølgen. En reservation kan bekræftes. En gæst uden reservation kan ikke bekræfte den. Den reserverede gæst kan først hente kvitteringen efter købets bekræftelse.', 'For a state-transition test, keep price and quantity fixed and vary the sequence. A reservation can be confirmed. A guest without a reservation cannot confirm it. A guest who has reserved can retrieve a receipt only after confirming the purchase.'),
      tr('White-box-test kan supplere med kendskab til koden. Find den betingelse, der afviser tomt lager, og kontrollér begge udfald. Brug derefter en kort eksplorativ session på det uventede, fx en gæst der skifter mellem reservation og kvittering. En vigtig fejl bliver til en gentagelig regressionstest.', 'White-box testing adds knowledge of the implementation. Locate the condition that rejects an empty stock and check both outcomes. Then explore unexpected behavior, such as a guest moving between reservation and receipt. Turn an important defect into a repeatable regression test.'),
    ],
    task: tr('Vælg den mindste afslørende test', 'Choose the smallest revealing test'),
    activity: [
      tr('Afprøv lager 0, 1 og 2. Skriv dit forventede svar før hvert forsøg. Vælg præcis den startværdi, der afslører en betingelse, som afviser den sidste billet.', 'Try stock values 0, 1 and 2. Write down the expected response first. Pick the exact starting value that exposes a condition which rejects the last ticket.'),
      tr('Undersøg derefter både den lovlige og den ulovlige rækkefølge. Beskriv hvilken fejl en ren grænseværditest ville overse.', 'Next examine both a valid sequence and an invalid one. Describe the defect a stock-boundary test alone would miss.'),
    ],
    evidence: tr('Du kan vælge mellem grænseværdi, tilstandsovergang og eksplorativ test og give et konkret eksempel på en fejl, hvert valg kan afsløre.', 'You can choose between boundary testing, state transitions and exploration, and name a concrete defect that each technique can reveal.'),
  },
  unit: {
    title: tr('Din første unit test af en billetordre', 'Your first unit test for a ticket order'),
    lead: tr('Festivalens billetordre starter som kladde. Hvem skal sikre, at en tom ordre aldrig kan indsendes, uanset om kaldet kommer fra Blazor eller API’et?', 'The festival ticket order starts as a draft. Who should ensure that an empty order can never be submitted, whether the call comes from Blazor or the API?'),
    concept: tr('Lad ordren håndhæve reglen', 'Let the order enforce the rule'),
    explanation: [
      tr('Order ejer sin samling af linjer og en status med privat setter. Kald den offentlige Submit-metode på en ny, tom ordre. NUnit skal både registrere en InvalidOperationException og kunne læse Draft bagefter. En metode, der ændrer status og derefter kaster en exception, ville ellers slippe gennem testen.', 'Order owns its lines and exposes a status with a private setter. Call its public Submit method on a new, empty order. NUnit should see an InvalidOperationException and still read Draft afterwards. Otherwise a method that changed the status and then threw an exception would pass the test.'),
      tr('Test også den anden vej. Læg én billetlinje på 350 kr. i en frisk ordre, kald Submit og kontrollér Submitted. Hver test kan køres alene. Kaldet går direkte til C#-objektet og er uafhængigt af browseren og databasedata fra en tidligere kørsel.', 'Test the other path too. Add one DKK 350 ticket line to a fresh order, call Submit and check for Submitted. Each test can run on its own. Calling the C# object directly keeps it independent of the browser and of data left in a database by an earlier run.'),
      tr('Submitted beskriver domæneobjektet i hukommelsen. Der er endnu intet bevis for, at PostgreSQL har gemt reservationen, eller at gæsten har fået en kvittering. Et separat priseksempel nedenfor bruger to varer à 100 kr. og to rabatpolitikker til at vise polymorfi. Festivalbilletten i salgsdemoen koster 350 kr.', 'Submitted describes the domain object in memory. It does not establish that PostgreSQL has stored the reservation or that the guest has received a receipt. A separate pricing example below uses two DKK 100 items and two discount policies to demonstrate polymorphism. The ticket in the festival sales demo costs DKK 350.'),
    ],
    task: tr('Prøv efter oplægget', 'Try it after the presentation'),
    activity: [
      tr('Tilføj et NUnit-projekt ved siden af det eksisterende domæneprojekt. Giv testprojektet en projektreference til appen. Kør de to Submit-tests og læs navn, forventning og faktisk resultat.', 'Add an NUnit project beside the existing domain project. Give the test project a reference to the app. Run the two Submit tests and read the name, expectation and actual result.'),
      tr('Fjern midlertidigt kontrollen for tomme ordrer i din lokale kopi. Forudsig hvilken test der fejler. Gendan kontrollen, kør igen, og vælg derefter en tilsvarende offentlig metode i din egen app.', 'Temporarily remove the empty-order guard in your local copy. Predict which test will fail. Restore the guard, run again, then choose a comparable public method in your own app.'),
    ],
    evidence: tr('Du kan oprette testprojektet, skrive de to observerbare udfald og forklare, hvorfor et grønt resultat stadig efterlader et spørgsmål om lagring.', 'You can create the test project, assert the two observable outcomes and explain why a green result still leaves a question about persistence.'),
  },
  integration: {
    title: tr('To gæster, én række i PostgreSQL', 'Two guests, one row in PostgreSQL'),
    lead: tr('I browserdemoen reserverer Alma først. Her starter to selvstændige klienter hver sit kald mod samme salg. Begge må gerne forsøge, og begge gæster kan vinde.', 'Alma reserves first in the browser demo. Here two independent clients each start a request against the same sale. Both may try, and either guest can win.'),
    concept: tr('Test transaktionsgrænsen', 'Test the transaction boundary'),
    explanation: [
      tr('En test med to efterfølgende kald kan bevise, at et tomt lager afviser Noah. Den giver ikke to skrivninger mulighed for at konkurrere. Faren opstår, hvis begge kald læser én ledig billet, før nogen af dem har sikret sin reservation. Beskyt lagerændringen og reservationen som én atomisk handling.', 'Two calls in sequence can prove that Noah is rejected once stock is empty. They do not give two writes the chance to compete. The risk arises if both requests read one available ticket before either one has secured it. Protect the stock change and the reservation as one atomic operation.'),
      tr('Brug et isoleret datasæt med én billet og uafhængige forbindelser. Frigiv de to forsøg sammen og vent på begge svar. På tværs af svarene skal der være præcis én succes og én konflikt om udsolgt. Fastlås ikke vinderens navn i assertionen.', 'Use an isolated data set with one ticket and independent connections. Release the two attempts together and await both responses. Across the pair, exactly one must succeed and one must report a sold-out conflict. Do not hard-code the winner’s name in the assertion.'),
      tr('Genlæs med en ny EF Core-kontekst. Den første kontekst kan have en entitet i sin change tracker, selv om databasen indeholder noget andet. Sammenhold vinderens ID og gæst med den faktisk gemte række; optæl også lager og aktive reservationer. En in-memory-provider kan ikke efterligne PostgreSQLs låse og isolation.', 'Read the data again in a fresh EF Core context. The first context can hold a tracked entity even when the database contains something else. Match the winner’s ID and guest to the stored row and count stock and active reservations. An in-memory provider cannot reproduce PostgreSQL locking and isolation.'),
    ],
    task: tr('Gentag konkurrencen med friske data', 'Repeat the race with fresh data'),
    activity: [
      tr('Kør laboratoriets integrationstest. Notér hvilken gæst der blev afvist og hvilken reservation der blev gemt, hvis du følger testen i debuggeren. Gentag med et nyt salg.', 'Run the lab’s integration test. If you step through the test, record the rejected guest and the reservation that was stored. Repeat using a fresh sale.'),
      tr('Sammenlign med Almas og Noahs efterfølgende kald i Bruno. Forklar, hvorfor samme to HTTP-statuskoder ikke i sig selv viser, om skrivningerne overlappede.', 'Compare this with Alma and Noah’s sequential Bruno requests. Explain why the same two HTTP status codes alone cannot tell you whether the writes overlapped.'),
    ],
    evidence: tr('Præcis én succes, én konflikt, én gemt reservation med vinderens ID og nul ledige billetter. At de to svar ser rigtige ud, er kun halvdelen af beviset.', 'Exactly one success, one conflict, one stored reservation with the winner’s ID, and zero stock. Seeing the correct pair of responses is only half the evidence.'),
  },
  release: {
    title: tr('Må festivalen åbne salget?', 'Can the festival open ticket sales?'),
    lead: tr('Prisberegningen er grøn. Samtidighedstesten fandt to reservationer til én billet. Hvilket af de to resultater skal afgøre åbningen?', 'The pricing tests are green. The concurrency test found two reservations for a single ticket. Which result should decide whether sales open?'),
    concept: tr('Sæt et stopkriterium før kørslen', 'Agree on a release gate before the run'),
    explanation: [
      tr('Et exit-kriterium gør beslutningen efterprøvbar. Festivalen har aftalt, at der kun må kunne gemmes én aktiv reservation til den sidste billet. Et brud på kriteriet standser salget, uanset hvor mange andre tests der består eller hvor høj kodedækningen er.', 'An exit criterion makes the decision reviewable. The festival has agreed that only one active reservation may be stored for the last ticket. Breaching this criterion blocks the sale, regardless of how many other tests pass or how much code is covered.'),
      tr('Registrér version, datasæt, det fejlede krav og den faktiske observation. Ret fejlen, og gentag forsøget med overlappende kald på den rettede version. En isoleret grøn prisberegning efter rettelsen fortæller stadig intet om lagerets konsistens.', 'Record the version, data set, failed requirement and observation. Fix the defect, then repeat the overlapping requests against that revision. A fresh green price calculation still tells you nothing about stock consistency.'),
      tr('En releasebeslutning kan have en restusikkerhed. Når lagerkravet er dokumenteret, kan holdet tage stilling til gæstens forståelse af ordlyden. Aftal hvem der ejer risikoen, hvad der skal observeres efter åbning, og hvad der udløser en pause eller en tilbagerulning.', 'A release decision may still carry uncertainty. Once the stock rule is supported by evidence, consider whether guests understand the wording. Agree who owns that risk, what to observe after opening and what would trigger a pause or rollback.'),
    ],
    task: tr('Skriv to releasebeslutninger', 'Write two release decisions'),
    activity: [
      tr('Vurder rapport A og B hver for sig. Brug ét krav, ét observeret resultat og den mulige konsekvens for Alma eller Noah i begrundelsen.', 'Judge reports A and B independently. Justify each decision using one requirement, one observation and one possible consequence for Alma or Noah.'),
      tr('Angiv, hvilket nyt resultat der ville ændre dit svar. Gør usikkerheden ved kvitteringens ordlyd til en opgave, en kollega kan undersøge med en gæst.', 'State which new result would change your decision. Turn the uncertainty about receipt wording into a task a colleague can investigate with a guest.'),
    ],
    evidence: tr('Din beslutning viser hvorfor dobbeltsalg blokerer åbningen, hvad der tæller som en retest, og hvem der følger op på den resterende UX-risiko.', 'Your decision explains why double-selling blocks release, what counts as a retest and who will follow up the remaining usability risk.'),
  },
  'bruno-e2e': {
    title: tr('Følg reservations-ID’et gennem Bruno', 'Follow the reservation ID through Bruno'),
    lead: tr('Et HTTP-svar på 200 kan stadig vise kvitteringen for den forkerte ordre. Brug samme ID hele vejen fra Almas reservation til hendes endelige beløb.', 'An HTTP 200 response could still contain a receipt for the wrong order. Follow the same ID from Alma’s reservation to the amount on her final receipt.'),
    concept: tr('Test en sammenhængende handel', 'Test the whole transaction'),
    explanation: [
      tr('En collection er en ordnet række forespørgsler med forventninger og variabler. Den første opretter et salg og gemmer runId. Reservationskaldet gemmer reservationId fra det faktiske svar. De efterfølgende kald bruger begge værdier. En ny kørsel begynder med friske data.', 'A collection is an ordered set of requests with assertions and variables. The first request creates a sale and stores its runId. The reservation request stores the reservationId from its actual response. Later requests reuse both values. Each run starts with fresh data.'),
      tr('HTTP-status fortæller om udfaldet for kaldet. Responskroppen fortæller om den faglige betydning. Noahs forventede 409 skal ledsages af sold_out og nul ledige. På kvitteringen skal ID, antal, beløb og valuta passe til Almas reservation. I lokaløvelsen simulerer X-Guest de to gæster.', 'The HTTP status describes the outcome of the request. The response body carries its business meaning. Noah’s expected 409 must include sold_out and zero stock. On the receipt, the ID, quantity, amount and currency must match Alma’s reservation. X-Guest represents the two guests in the local lab.'),
      tr('Test også tidsrækkefølgen. Før bekræftelsen er en kvittering endnu ikke tilgængelig; efter bekræftelsen kan Alma hente den. API-forløbet går på tværs af systemets lag. Det efterprøver hverken en Blazor-knaps tilgængelighed eller gæstens forståelse af kvitteringen.', 'Check the sequence as well. A receipt is unavailable before confirmation; afterwards Alma can retrieve it. This API flow crosses system layers. It does not establish whether the Blazor button is accessible or whether the guest understands the receipt.'),
    ],
    task: tr('Få en grøn HTTP-respons til at fejle testen', 'Make a successful HTTP response fail its test'),
    activity: [
      tr('Hent laboratoriet og pak det ud. Åbn bruno-mappen som collection, og kør grundøvelsens kald 01–07 i roden i rækkefølge. Brug No Environment mod det hostede API eller local mod din lokale Compose-stack.', 'Download and extract the lab. Open the bruno folder as a collection and run the basic requests 01–07 at the collection root in order. Use No Environment for the hosted API or local for your local Compose stack.'),
      tr('Skift kun det forventede kvitteringsbeløb fra 350 til 351 i beløbstesten. Kør igen, find forskellen mellem HTTP-status og assertion, og gendan 350. Sammenlign to kørsler: ID’erne skifter, mens kravet er det samme.', 'Change only the expected receipt amount from 350 to 351 in the amount assertion. Run again, inspect the difference between HTTP success and assertion failure, then restore 350. Compare two runs: their IDs change, but the requirement stays the same.'),
    ],
    evidence: tr('Du kan vise Noahs korrekte afslag og følge Almas dynamiske reservations-ID ind i en kvittering på én billet til 350 DKK.', 'You can show Noah’s correct rejection and trace Alma’s dynamic reservation ID into a receipt for one ticket costing DKK 350.'),
  },
  'ci-cd': {
    title: tr('Lad den røde kvittering stoppe en release', 'Let a failing receipt test stop a release'),
    lead: tr('En commit ændrer forventningen på kvitteringen. Koden bygger stadig. Hvordan opdager teamet, at den pågældende version ikke opfylder aftalen?', 'A commit changes the expectation for the receipt. The code still builds. How does the team discover that this revision fails the agreed contract?'),
    concept: tr('Kør samme kontrol lokalt og i pipelinen', 'Run the same check locally and in the pipeline'),
    explanation: [
      tr('Kontinuerlig integration bygger og tester det konkrete commit. Start samme API og PostgreSQL-version som i laboratoriet, vent på at tjenesterne er klar, og kør .NET-testene. Bruno CLI bruger derefter de samme requestfiler og assertions som den grafiske klient.', 'Continuous integration builds and tests the actual commit. Start the same API and PostgreSQL versions as the lab, wait for the services to become ready, then run the .NET tests. Bruno CLI uses the same request files and assertions as the graphical client.'),
      tr('En test, der rammer et allerede deployet API, kan blive grøn mod gårsdagens kode. Byg API’et fra det commit, der skal bedømmes. Giv hvert forsøg et separat run-ID og lad den første fejlede kommando returnere en fejlkode til jobbet.', 'A test aimed at an already-deployed API could pass against yesterday’s code. Build the API from the commit under review. Give each attempt its own run ID and let the first failing command return a nonzero exit code to the job.'),
      tr('Levering kræver, at den oprindelige testfejl stadig stopper release-jobbet. Gem testloggen for den fejlede kørsel, også selv om releasen springes over. Kontroller derefter den rettede revision med samme collection og nye data. Næste trin må kun bruge den version, der har bestået.', 'Delivery depends on the original test failure blocking the release job. Preserve the test log even when delivery is skipped. Check the corrected revision with the same collection and fresh data. The next step must use the exact revision that passed.'),
    ],
    task: tr('Find den første nyttige linje i loggen', 'Find the first useful line in the log'),
    activity: [
      tr('Kør den samme collection fra terminalen. Find requestnavnet og assertionens forventede og faktiske værdi. Et afsluttende rødt job uden den konkrete fejl er ikke nok til at gentage fejlen.', 'Run the same collection from the terminal. Find the request name and the expected and actual assertion values. A red job summary without the specific failure is not enough to reproduce the defect.'),
      tr('Ret beløbsforventningen til 350 igen og gentag. Sammenhold de to kørsler og deres commit-ID, og beskriv, hvilke data pipelinen skal gemme ved en fremtidig fejl.', 'Restore the expected amount to 350 and rerun. Compare the two runs and their commit IDs, then describe which evidence the pipeline should retain the next time it fails.'),
    ],
    evidence: tr('Du kan pege på det commit og den assertion, der stoppede releasen, og gentage fejlen lokalt uden at genbruge en anden klasses salg.', 'You can identify the commit and assertion that blocked release and reproduce the failure locally without reusing another group’s sale.'),
  },
  performance: {
    title: tr('Find ventetiden ved salgsstart', 'Find the delay when ticket sales open'),
    lead: tr('Fire gange så mange samtidige gæster giver næsten samme antal svar pr. sekund. Gæsterne venter længere, men ventetiden alene afslører ikke årsagen.', 'Four times as many concurrent guests produce almost the same number of responses per second. Guests wait longer, but latency alone does not reveal the cause.'),
    concept: tr('Læs hastighed og korrekthed hver for sig', 'Read speed and correctness separately'),
    explanation: [
      tr('Gennemløb er afsluttede kald pr. sekund. Svartid er tiden fra afsendt kald til svar. p95 er den svartid, som cirka 95 % af de målte kald ligger på eller under. Det er hverken gennemsnittet eller den langsomste gæsts tid. Angiv tidsvindue, måleenhed og last, så to kørsler kan sammenlignes.', 'Throughput is completed requests per second. Latency is elapsed time from request to response. The p95 is the latency at or below which about 95% of observed requests fell. It is neither the average nor the slowest guest’s request. State the time window, units and load before comparing runs.'),
      tr('Når køen vokser, kan gennemløbet flade ud, mens p95 stiger. Følg en langsom reservation fra API’et til databasen. Opdel tiden i venten på forbindelse, databasearbejde og venten på lås. Samtidig stigende databaseventetid giver en hypotese, der kræver en ekstra måling.', 'As the queue grows, throughput can flatten while p95 rises. Trace a slow reservation from API to database. Separate connection-pool wait, query execution and lock wait. Rising database wait suggests a hypothesis that needs an additional measurement.'),
      tr('Fejlprocent kræver en definition. I et friskt salg med én billet og ét forsøg pr. gæst forventer vi én reservation. De øvrige kan korrekt få 409 sold_out. Hold de svar adskilt fra timeouts og uventede 5xx. Tæl også gemte reservationer, for en hurtig dobbeltbooking er stadig en fejl.', 'Error rate needs a definition. In a fresh sale with one ticket and one attempt per guest, expect one reservation. The others may correctly receive 409 sold_out. Count those separately from timeouts and unexpected 5xx responses. Also count stored reservations: a fast double-booking is still a defect.'),
    ],
    task: tr('Vælg den næste måling', 'Choose the next measurement'),
    activity: [
      tr('Sammenlign de to illustrative belastningskørsler. Beregn ændringen i gennemløb og p95. Skriv en hypotese om køen, og vælg en måling, som kan afkræfte den.', 'Compare the two illustrative load runs. Calculate the change in throughput and p95. Write a hypothesis about the queue and choose a measurement that could disprove it.'),
      tr('Sammenhold antallet af forsøg med accepterede reservationer, udsolgt-svar og uventede fejl. Spørg derefter, hvor mange aktive reservationer PostgreSQL faktisk gemte.', 'Reconcile the attempts with accepted reservations, sold-out responses and unexpected failures. Then ask how many active reservations PostgreSQL actually stored.'),
    ],
    evidence: tr('Du kan forklare, hvad en p95 på 950 ms betyder, hvorfor ét HTTP-afslag kan være korrekt, og hvorfor databaseventetid ikke i sig selv beviser en låseflaskehals.', 'You can explain what a p95 of 950 ms means, why an HTTP rejection can be correct and why database wait alone does not prove a lock bottleneck.'),
  },
  ux: {
    title: tr('Kan gæsten finde billetten ved indgangen?', 'Can the guest find the ticket at the gate?'),
    lead: tr('API’et kan returnere 200, mens gæsten står ved indgangen med en reservation i stedet for en kvittering. Test det øjeblik, hvor gæsten skal beslutte, hvad beskeden betyder.', 'The API may return 200 while a guest stands at the gate holding a reservation instead of a receipt. Test the moment when the guest decides what the message means.'),
    concept: tr('Se handlingen, før du forklarer den', 'Observe the action before interpreting it'),
    explanation: [
      tr('Giv en neutral opgave: “Find det, du skal vise ved indgangen.” Undgå at nævne knappen eller ordet kvittering. Bed gæsten tænke højt, og giv tid til at orientere sig. Notér skærmen, den første handling, tøven og gæstens egne ord.', 'Give a neutral task: “Find what you need to show at the gate.” Avoid naming the button or mentioning a receipt. Ask the guest to think aloud and allow time to look around. Record the screen, first action, hesitation and the guest’s own words.'),
      tr('Skeln mellem observation og fortolkning. “Gæsten stoppede ved Din billet er reserveret” er en observation. “Gæsten tror, der allerede er betalt” er en hypotese. Spørg bagefter, hvad gæsten mener, der skete med købet. En anden gæst prøver udsolgt-forløbet, så I også ser, om afslaget forstås.', 'Distinguish observation from interpretation. “The guest stopped at Your ticket is reserved” is an observation. “The guest believes they have paid” is a hypothesis. Afterwards, ask what they think happened to the purchase. Have a different guest try the sold-out journey to see whether the rejection is understood.'),
      tr('Ret ét forhold ad gangen. Prøv fx at skrive “Bekræft køb” på den næste handling og gentag opgaven med en ny deltager. Observer om gæsten finder den rigtige kvittering uden hjælp. Supplér med tastatur og oplæst status, så en ændring i billetstatus også kan opfattes uden syn og mus.', 'Change one thing at a time. For example, label the next action “Confirm purchase” and repeat the task with a new participant. Observe whether they reach the correct receipt without help. Also check keyboard navigation and announced status so a change can be perceived without sight or a mouse.'),
    ],
    task: tr('Gennemfør to korte observationer', 'Run two short observations'),
    activity: [
      tr('Lad én gæst følge Alma og én gæst følge Noah. Brug den samme neutrale opgave. Skriv én faktisk handling eller et citat pr. person, før I fortolker det.', 'Ask one guest to follow Alma and another to follow Noah. Use the same neutral task. Write down one actual action or quote per person before interpreting it.'),
      tr('Vælg én ændring ud fra observationen. Aftal et observerbart succeskriterium, og giv næste deltager den samme opgave. En lille test kan pege på en misforståelse, men giver ikke en pålidelig procent for alle festivalgæster.', 'Choose one change from the observation. Agree on an observable success criterion and give the next participant the same task. A small test can uncover a misunderstanding without establishing how often it occurs for all festival guests.'),
    ],
    evidence: tr('Du kan vise forskel på handling, fortolkning og forbedring og beskrive en ny test, der kan fortælle, om ændringen hjalp.', 'You can separate an action, an interpretation and an improvement, then describe a new test that can show whether the change helped.'),
  },
} satisfies Record<string, Chapter>

export type ReadingSlug = keyof typeof readingMaterial
export function isReadingSlug(slug: string): slug is ReadingSlug {
  return Object.prototype.hasOwnProperty.call(readingMaterial, slug)
}
