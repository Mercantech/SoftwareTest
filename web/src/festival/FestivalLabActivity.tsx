import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import CodeBlock from '../components/CodeBlock'
import RiskMatrix from '../components/RiskMatrix'
import TraceabilityBoard from '../components/TraceabilityBoard'
import type { Lang } from '../i18n/LanguageContext'
import { tr, type ReadingSlug } from './readingMaterial'
import { Explore } from './slideElements'

type Props = { lang: Lang }
const startLab = 'docker compose up -d --build --wait'

function LabDownload({ lang, children }: Props & { children: string }) {
  const da = lang === 'da'
  return <section>
    <h3>{da ? 'Kør lokalt med Docker' : 'Run locally with Docker'}</h3>
    <p>{da ? 'Pak ZIP-filen ud. Kør fra mappen med compose.yaml. Laboratoriet starter API’et på localhost:5088 og PostgreSQL på et privat Docker-netværk.' : 'Extract the ZIP file and run these commands from the folder containing compose.yaml. The lab starts the API on localhost:5088 and PostgreSQL on a private Docker network.'}</p>
    <p><a download href="/downloads/festival-lab.zip" className="btn btn--ghost">{da ? 'Hent festivallaboratoriet (.zip)' : 'Download the festival lab (.zip)'}</a></p>
    <CodeBlock language="bash">{startLab + '\n' + children}</CodeBlock>
    <p>{da ? 'Hvert nyt run får egne data. Stop tjenesterne efter brug med ' : 'Each new run gets its own data. Stop the services afterwards with '}<code>docker compose down</code>.</p>
  </section>
}

function DataTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: ReactNode[][] }) {
  return <div className="festival-reading__scroll"><table>
    <caption>{caption}</caption>
    <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
  </table></div>
}

function FieldNotes({ lang, storageKey, fields }: Props & { storageKey: string; fields: string[] }) {
  const [values, setValues] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
      return Array.isArray(saved) && saved.every(item => typeof item === 'string') ? saved : []
    } catch { return [] }
  })
  function write(index: number, value: string) {
    const updated = fields.map((_, i) => i === index ? value : values[i] ?? '')
    setValues(updated)
    try { localStorage.setItem(storageKey, JSON.stringify(updated)) } catch { /* The notes still work in memory. */ }
  }
  return <div className="festival-reading__script">
    <p>{lang === 'da' ? 'Noterne hører til denne browser. Brug fiktive gæster i beskrivelsen.' : 'These notes belong to this browser. Use fictional guests in the description.'}</p>
    {fields.map((label, index) => <label key={index}>{label}
      <textarea value={values[index] ?? ''} onChange={event => write(index, event.target.value)} />
    </label>)}
  </div>
}

function OverviewMap({ lang }: Props) {
  const da = lang === 'da'
  const rows = [
    ['testplan', tr('Hvad er starttilstand og bestået resultat?', 'What are the starting state and the passing outcome?'), tr('Testplan', 'Test plan')],
    ['metodikker', tr('Hvilket input kan afsløre grænsefejlen?', 'Which input exposes the boundary defect?'), tr('Testmetodikker', 'Testing methods')],
    ['unit', tr('Må en tom billetordre indsendes?', 'Can an empty ticket order be submitted?'), tr('Unit testing', 'Unit testing')],
    ['integration', tr('Hvad gemmes ved to overlappende kald?', 'What is stored after two overlapping requests?'), tr('Integrationstest', 'Integration testing')],
    ['release', tr('Er lagerfejlen en grund til at vente?', 'Does the stock defect block release?'), tr('Release og kvalitet', 'Release readiness')],
    ['bruno-e2e', tr('Har kvitteringen det rigtige reservations-ID?', 'Does the receipt contain the right reservation ID?'), tr('Bruno og E2E', 'Bruno and E2E')],
    ['ci-cd', tr('Hvilket commit er faktisk testet?', 'Which commit was actually tested?'), tr('CI/CD', 'CI/CD')],
    ['performance', tr('Hvor venter gæsterne ved høj belastning?', 'Where do guests wait under load?'), tr('Performance', 'Performance testing')],
    ['ux', tr('Kan gæsten finde den rigtige kvittering?', 'Can the guest find the correct receipt?'), tr('UX-test', 'UX testing')],
  ] as const
  return <>
    <h3>{da ? 'Fra telefon til kvittering' : 'From phone to receipt'}</h3>
    <Explore lang={lang} prompt={da ? 'Vælg et lag. Hvad kan du efterprøve her?' : 'Choose a layer. What can you verify here?'} choices={[
      { label: 'Blazor', result: da ? 'Alma ser en bekræftelsesknap efter reservationen. Noah ser en udsolgt-besked. En browsertest kan kontrollere begge visninger.' : 'Alma sees a confirmation button after reserving. Noah sees a sold-out message. A browser test can check both screens.' },
      { label: 'HTTP API', result: da ? 'API’et returnerer 201 til Alma og 409 til Noah. Et andet kald bekræfter Almas køb. Først derefter kan hun hente kvitteringen.' : 'The API returns 201 to Alma and 409 to Noah. A separate request confirms Alma’s purchase. Only then can she retrieve the receipt.' },
      { label: 'PostgreSQL', result: da ? 'Genlæs samme salg og reservations-ID fra en ny forbindelse. Der skal være én reservation og nul ledige. Før bekræftelsen er reservationen endnu ikke markeret som gennemført.' : 'Read the same sale and reservation ID from a fresh connection. There should be one reservation and zero stock. Before confirmation, the reservation is still unconfirmed.' },
    ]} />
    <DataTable caption={da ? 'Følg en testbeslutning videre i pensummet.' : 'Follow a testing decision into the relevant lesson.'} columns={[da ? 'Spørgsmål' : 'Question', da ? 'Lektion' : 'Lesson']}
      rows={rows.map(([path, question, label]) => [question[lang], <Link key={path} to={'/test/' + path}>{label[lang]}</Link>])} />
  </>
}

function PlanWorkshop({ lang }: Props) {
  const da = lang === 'da'
  const R1 = da ? 'Højst én reservation på den sidste billet' : 'At most one reservation for the last ticket'
  const R2 = da ? 'Kvittering efter bekræftelse og kun til ejeren' : 'Receipt after confirmation and only for the owner'
  const cases = [
    { id: 'TC-01', label: da ? 'Alma får ID, og lageret falder til nul' : 'Alma gets an ID and stock drops to zero' },
    { id: 'TC-02', label: da ? 'Noahs efterfølgende forsøg giver 409' : 'Noah’s later attempt returns 409' },
    { id: 'TC-03', label: da ? 'To overlappende forsøg gemmer én reservation' : 'Two overlapping attempts store one reservation' },
    { id: 'TC-04', label: da ? 'Alma kan først hente kvitteringen efter bekræftelsen' : 'Alma can only retrieve a receipt after confirmation' },
    { id: 'TC-05', label: da ? 'Noah har ingen adgang til Almas kvittering' : 'Noah cannot read Alma’s receipt' },
  ]
  return <>
    <h3>{da ? 'Hvilke testtilfælde dækker kravet?' : 'Which cases cover the requirement?'}</h3>
    <TraceabilityBoard requirements={[{ id: 'F-01', label: R1, testCaseIds: ['TC-01', 'TC-02', 'TC-03'] }, { id: 'F-02', label: R2, testCaseIds: ['TC-04', 'TC-05'] }]}
      testCases={cases} requirementsLabel={da ? 'Krav' : 'Requirements'} testCasesLabel={da ? 'Testtilfælde' : 'Test cases'}
      hintLabel={da ? 'Vælg et krav for at se de tilknyttede kontroller.' : 'Select a requirement to see its checks.'} />
    <h3 id="risikomatrice">{da ? 'Hvad skal testes først?' : 'What should you test first?'}</h3>
    <p>{da
      ? 'Ved salgsstart frygter teamet især dobbeltsalg. Hvis mange gæster nu må vente længe på kvitteringen, hvordan ændrer det så rækkefølgen?'
      : 'When sales open, the team is most concerned about double-selling. If many guests now face a long wait for their receipts, how does that change the ranking?'}</p>
    <RiskMatrix lang={lang} storageKey="festival-risk-matrix-v1" mitigationLabel={da ? 'Kontrol' : 'Check'} risks={[
      { id: 'double', title: da ? 'Dobbeltsalg' : 'Double-selling', likelihood: 3, impact: 5, mitigation: da ? 'Kør to overlappende kald og genlæs alle reservationer for salget.' : 'Run two overlapping requests and reread every reservation for the sale.' },
      { id: 'delay', title: da ? 'Forsinket kvittering' : 'Delayed receipt', likelihood: 3, impact: 2, mitigation: da ? 'Mål svartid ved hentning, og observer om gæsten trykker igen.' : 'Measure receipt latency and observe whether the guest taps again.' },
    ]} />
    <h3>{da ? 'Dine gentagelige testtilfælde' : 'Your repeatable test cases'}</h3>
    <FieldNotes lang={lang} storageKey="festival-testplan-v1" fields={da
      ? ['Alma · startdata, handling og forventning', 'Noah · startdata, handling og forventning', 'Kørsel · run-ID, faktisk resultat og afgørelse']
      : ['Alma · starting data, action and expectation', 'Noah · starting data, action and expectation', 'Execution · run ID, actual result and verdict']} />
  </>
}

function Methods({ lang }: Props) {
  const da = lang === 'da'
  const [initial, setInitial] = useState(1)
  const [stock, setStock] = useState(1)
  const [result, setResult] = useState<'reserved' | 'sold_out' | null>(null)
  function start(value: number) { setInitial(value); setStock(value); setResult(null) }
  function reserve() {
    if (stock > 0) { setStock(stock - 1); setResult('reserved') }
    else setResult('sold_out')
  }
  return <div className="festival-reading__activities">
    <section>
      <h3>{da ? 'Afprøv lagergrænsen' : 'Try the stock boundary'}</h3>
      <p>{da ? 'Dette lille modeleksempel tager én billet ad gangen. Vælg et startlager og forudsig resultatet, før du reserverer.' : 'This small model takes one ticket at a time. Choose a starting stock and predict the result before reserving.'}</p>
      <div className="festival-reading__links" role="group" aria-label={da ? 'Vælg startlager' : 'Choose starting stock'}>
        {[0, 1, 2].map(n => <button key={n} type="button" className="btn btn--ghost" aria-pressed={n === initial} onClick={() => start(n)}>{da ? 'Start med ' : 'Start with '}{n}</button>)}
        <button type="button" className="btn btn--primary" onClick={reserve}>{da ? 'Reservér én' : 'Reserve one'}</button>
      </div>
      <output>{da ? 'Ledige' : 'Available'}: {stock}{result && ' · ' + (result === 'reserved' ? '201 reserved' : '409 sold_out')}</output>
    </section>
    <Explore lang={lang} prompt={da ? 'Vælg et udgangspunkt for næste handling.' : 'Choose a starting state for the next action.'} choices={[
      { label: da ? 'Bekræft en reservation' : 'Confirm a reservation', result: da ? 'Et gyldigt ID, den rigtige gæst og POST /confirm giver 200 confirmed. Gæsten kan nu hente kvitteringen.' : 'A valid ID, the correct guest and POST /confirm give 200 confirmed. The guest can now retrieve the receipt.' },
      { label: da ? 'Bekræft et ukendt ID' : 'Confirm an unknown ID', result: da ? 'Et veludformet UUID uden tilhørende reservation giver 404 reservation_not_found. Der må hverken opstå køb eller kvittering.' : 'A well-formed UUID with no matching reservation returns 404 reservation_not_found. Neither a purchase nor a receipt may be created.' },
      { label: da ? 'Hent kvittering for tidligt' : 'Get the receipt too early', result: da ? 'Den rigtige gæst har et gyldigt ID, men købet er endnu ikke bekræftet. Svaret er 409 not_confirmed.' : 'The correct guest has a valid ID but has not confirmed the purchase yet. The response is 409 not_confirmed.' },
    ]} />
  </div>
}

function UnitExample({ lang }: Props) {
  const da = lang === 'da'
  return <>
    <h3>{da ? 'Fra eksisterende solution til den første test' : 'From an existing solution to the first test'}</h3>
    <p>{da ? 'Kør fra mappen med Shop.sln og det eksisterende Shop-projekt. Brug .NET 10 SDK til eksemplet. Projektreferencen peger fra testen til appen.' : 'Run from the folder containing Shop.sln and the existing Shop project. Use the .NET 10 SDK for this example. The reference points from the test project to the app.'}</p>
    <CodeBlock language="bash">{`dotnet new nunit -n Shop.Tests -f net10.0
dotnet sln Shop.sln add Shop.Tests/Shop.Tests.csproj
dotnet add Shop.Tests/Shop.Tests.csproj reference Shop/Shop.csproj`}</CodeBlock>
    <p>{da ? 'Gem disse testmetoder i OrderTests i Shop.Tests med using NUnit.Framework og using Shop. Den første undersøger én afvisning; den anden gennemfører en ordre med én billetlinje.' : 'Put these two test methods in OrderTests in Shop.Tests, importing NUnit.Framework and Shop. The first checks one rejection; the second submits an order with one ticket line.'}</p>
    <h4>Shop/Order.cs</h4>
    <CodeBlock language="csharp">{`public void Submit()
{
    if (_lines.Count == 0)
        throw new InvalidOperationException("An empty order cannot be submitted.");

    Status = OrderStatus.Submitted;
}`}</CodeBlock>
    <h4>Shop.Tests/OrderTests.cs</h4>
    <CodeBlock language="csharp">{`[Test]
public void Submit_EmptyOrder_RejectsAndStaysDraft()
{
    var order = new Order();
    Assert.Throws<InvalidOperationException>(() => order.Submit());
    Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));
}

[Test]
public void Submit_OrderWithOneLine_ChangesStatusToSubmitted()
{
    var order = new Order();
    order.AddLine(unitPrice: 350m, quantity: 1);
    order.Submit();
    Assert.That(order.Status, Is.EqualTo(OrderStatus.Submitted));
}`}</CodeBlock>
    <CodeBlock language="bash">{'dotnet test Shop.sln --filter "Name~Submit_"'}</CodeBlock>
    <details>
      <summary>{da ? 'Udvidelse · test en studierabat uafhængigt af checkout' : 'Extension · test a student discount independently of checkout'}</summary>
      <p>{da ? 'Antag at festivalen tilbyder studerende 10 % rabat. Én billet til 350 kr. skal da koste 315 kr. Opret denne ekstra implementering i Shop og tilføj en test i Shop.Tests. Tilstandstesten af Submit kan køres uændret.' : 'Suppose the festival offers students a 10% discount. One DKK 350 ticket should then cost DKK 315. Add this implementation to Shop and the test to Shop.Tests. The Submit state tests can run unchanged.'}</p>
      <CodeBlock language="csharp">{`public sealed class StudentDiscount : IDiscountPolicy
{
    public decimal Apply(decimal subtotal) => subtotal * 0.90m;
}`}</CodeBlock>
      <CodeBlock language="csharp">{`[Test]
public void Total_StudentTicket_Returns315()
{
    var order = new Order();
    order.AddLine(unitPrice: 350m, quantity: 1);

    Assert.That(order.Total(new StudentDiscount()), Is.EqualTo(315m));
}`}</CodeBlock>
    </details>
    <p><a href="#ordre-kildekode">{da ? 'Åbn domæneklasserne og det komplette NUnit-projekt' : 'Open the domain classes and complete NUnit project'}</a></p>
  </>
}

function Integration({ lang }: Props) {
  const da = lang === 'da'
  return <>
    <h3>{da ? 'Følg testens tre observationer' : 'Follow the three observations'}</h3>
    <Explore lang={lang} prompt={da ? 'Åbn ét trin i OverlappingReservations_OneTicket_StoresOnlyTheWinner.' : 'Open a step in OverlappingReservations_OneTicket_StoresOnlyTheWinner.'} choices={[
      { label: da ? 'Gør kaldene samtidige' : 'Overlap the calls', result: da ? 'Testen låser salgets række fra en tredje forbindelse. Mens låsen holdes, sendes de to HTTP-kald. Først når PostgreSQL ser begge skrivere vente, frigives rækken. En hurtig testmaskine kan derfor ikke skjule et sekventielt forsøg.' : 'A third connection locks the sale row. While it holds the lock, the test sends both HTTP requests. It releases the row only after PostgreSQL sees both writers waiting. A fast machine cannot quietly turn this into a sequential test.' },
      { label: da ? 'Sammenlign svar' : 'Compare responses', result: da ? 'Svarene skal tilsammen indeholde én 201 og én 409. Gem ID’et fra den accepterede reservation, og kontrollér sold_out i afslaget. Begge navne er gyldige vindere.' : 'The pair must contain one 201 and one 409. Keep the reservation ID from the accepted response and verify sold_out on the rejection. Either name is a valid winner.' },
      { label: da ? 'Genlæs lageret' : 'Read back stock', result: da ? 'En ny FestivalDb med AsNoTracking læser salg og reservationer. Kontrollér antal = 1, available = 0, vinderens ID og navn samt ConfirmedAt = null. Reservationen er endnu ikke et køb.' : 'A new FestivalDb using AsNoTracking reads the sale and its reservations. Check count = 1, available = 0, the winner’s ID and name, and ConfirmedAt = null. The reservation is not yet a purchase.' },
    ]} />
    <LabDownload lang={lang}>{'docker compose run --rm integration'}</LabDownload>
  </>
}

function ReleaseReports({ lang }: Props) {
  const da = lang === 'da'
  const [report, setReport] = useState(0)
  return <>
    <h3>{da ? 'Vurder testrapporten' : 'Review the test report'}</h3>
    <div className="festival-reading__links" role="group" aria-label={da ? 'Vælg eksempelrapport' : 'Select an example report'}>
      {[0, 1].map(n => <button key={n} type="button" className="btn btn--ghost" aria-pressed={n === report} onClick={() => setReport(n)}>{da ? 'Rapport ' : 'Report '}{n ? 'B' : 'A'}</button>)}
    </div>
    <DataTable caption={da ? 'Eksempelrapport om åbningskandidaten' : 'Sample release-candidate report'} columns={[da ? 'Kontrol' : 'Check', da ? 'Observation' : 'Observation']} rows={[
      [da ? 'Pris og antal' : 'Price and quantity', '1 × 350 DKK'],
      [da ? 'Gemte reservationer for sidste billet' : 'Stored reservations for the last ticket', report ? '1' : '2'],
      [da ? 'Gæstens forståelse af kvitteringen' : 'Guest’s understanding of the receipt', da ? 'Afventer brugertest' : 'Awaiting usability test'],
    ]} />
    <Explore key={report} lang={lang} prompt={da ? 'Hvad vil du anbefale?' : 'What would you recommend?'} choices={[
      { label: da ? 'Åbn salget' : 'Open sales', result: report ? (da ? 'Lagerkravet er opfyldt i retesten. En betinget åbning kræver en ejer og opfølgning på kvitteringens ordlyd. Registrér den usikkerhed i beslutningen.' : 'The stock requirement passed the retest. Conditional release needs an owner and follow-up for receipt wording. Record that uncertainty in the decision.') : (da ? 'To gemte reservationer bryder stopkriteriet. Grøn prisberegning beskytter ikke festivalen mod dobbeltsalg.' : 'Two stored reservations breach the release gate. Passing price tests do not protect the festival from double-selling.') },
      { label: da ? 'Vent med åbningen' : 'Pause the release', result: report ? (da ? 'En udsættelse kan begrundes, hvis en forståelig kvittering er et exit-kriterium. Angiv en konkret gæsteobservation, som kan ændre beslutningen.' : 'A delay can be justified if a comprehensible receipt is an exit criterion. Name a specific guest observation that could change the decision.') : (da ? 'Stopkriteriet er brudt. Kræv en rettelse og en ny samtidighedstest med én gemt reservation for én billet.' : 'The release gate was breached. Require a fix and a fresh concurrency test showing one stored reservation for one ticket.') },
    ]} />
  </>
}

function Bruno({ lang }: Props) {
  const da = lang === 'da'
  const id = '{{reservationId}}'
  return <>
    <h2 id="bruno-flow">{da ? 'Følg de syv kald i Bruno' : 'Follow the seven requests in Bruno'}</h2>
    <p><a href="/rapporter/bruno.html">{da ? 'Se Bruno-rapporten fra seneste deployment' : 'View the Bruno report from the latest deployment'}</a></p>
    <p>{da ? 'Åbn mappen bruno som collection i Bruno Desktop. Vælg No Environment for at bruge det hostede API på testing.mercantec.tech. Vælg local, hvis dit lokale API kører på port 5088. I begge tilfælde udfylder Bruno ' : 'Open the bruno folder as a collection in Bruno Desktop. Choose No Environment to use the hosted API at testing.mercantec.tech. Choose local if your local API is running on port 5088. In both cases Bruno fills in '}<code>{'{{baseUrl}}'}</code>{da ? ' med den valgte adresse.' : ' with the selected address.'}</p>
    <p>{da ? 'Kør 01–07 i collectionens rod for at følge grundøvelsen med én billet. I samme collection kan du også ' : 'Run 01–07 at the collection root for the one-ticket exercise. In the same collection you can also '}<a href="#bruno-advanced">{da ? 'teste et salg med to billetter og en gentaget bekræftelse' : 'test a two-ticket sale with a confirmation retry'}</a>.</p>
    <DataTable caption={da ? 'Grundøvelsens syv kald' : 'The seven requests in the basic exercise'} columns={[da ? 'Handling' : 'Action', 'HTTP', da ? 'Kontrollér og gem' : 'Check and capture']} rows={[
      ['01 · POST /api/runs', '201', da ? 'Én billet til 350 DKK. Gem runId.' : 'One ticket at DKK 350. Save runId.'],
      ['02 · Alma · POST …/reservations', '201', da ? 'Reserveret, nul ledige. Gem reservationId.' : 'Reserved, zero available. Save reservationId.'],
      ['03 · Noah · POST …/reservations', '409', 'sold_out, available = 0'],
      ['04 · Alma · GET …/receipt', '409', 'not_confirmed'],
      ['05 · Alma · POST …/confirm', '200', id + ', confirmed'],
      ['06 · Alma · GET …/receipt', '200', id + ', Alma, 1 × 350 DKK'],
      ['07 · Noah · GET …/receipt', '403', 'wrong_guest'],
    ]} />
    <h3>{da ? 'Gem værdierne, når svaret kommer' : 'Save values when the response arrives'}</h3>
    <p>{da ? 'Send 01 New run med JSON-bodyen ' : 'Send 01 New run with the JSON body '}<code>{'{"available":1}'}</code>.
      {' '}{da ? 'API’et returnerer salgskørslens nye ID. Åbn Script → Post Response på requesten. Her står JavaScript-linjen fra filens ' : 'The API returns the new run ID. Open Script → Post Response on the request. This is the JavaScript line from the file’s '}<code>script:post-response</code>{da ? '-blok.' : ' block.'}</p>
    <CodeBlock language="javascript">{'bru.setVar("runId", res.getBody().runId);'}</CodeBlock>
    <p>{da ? 'Bruno læser JSON-svaret med ' : 'Bruno reads the JSON response with '}<code>res.getBody()</code>{da ? ' og gemmer feltet som en runtime-variabel. Når du sender 02 Reserve for Alma, indsætter Bruno den værdi i URL’en. Requesten sender også headeren ' : ' and saves the field as a runtime variable. When you send 02 Reserve for Alma, Bruno inserts that value into the URL. The request also sends the header '}<code>X-Guest: Alma</code>.</p>
    <CodeBlock language="text">{'POST {{baseUrl}}/api/runs/{{runId}}/reservations'}</CodeBlock>
    <p>{da ? 'Svaret på 02 indeholder Almas reservations-ID. Dets Post Response-script gemmer det til kald 04–07. Kald 03 bruger stadig runId til at prøve at reservere på det samme salg.' : 'The response to 02 contains Alma’s reservation ID. Its Post Response script saves it for requests 04–07. Request 03 still uses runId to try reserving a ticket in the same sale.'}</p>
    <CodeBlock language="javascript">{'bru.setVar("reservationId", res.getBody().reservationId);'}</CodeBlock>
    <h3>{da ? 'Skriv testen på selve kaldet' : 'Write the test on the request'}</h3>
    <p>{da ? 'Åbn 05 Confirm og vælg Tests på requesten. Fanen svarer til ' : 'Open 05 Confirm and select Tests on the request. The tab corresponds to the '}<code>tests</code>{da ? '-blokken i .bru-filen. URL’en bruger begge gemte ID’er. Når API’et har svaret, kører Bruno hver navngiven test og viser resultatet sammen med svaret.' : ' block in the .bru file. The URL uses both saved IDs. After the API responds, Bruno runs each named test and shows the result alongside the response.'}</p>
    <CodeBlock language="text">{`post {
  url: {{baseUrl}}/api/runs/{{runId}}/reservations/{{reservationId}}/confirm
  body: none
  auth: none
}

headers {
  X-Guest: Alma
}

tests {
  test("HTTP 200 accepts the confirmation", function () {
    expect(res.getStatus()).to.equal(200);
  });

  test("The response matches the reservation ID saved in request 02", function () {
    expect(res.getBody().reservationId).to.equal(bru.getVar("reservationId"));
  });

  test("The reservation status is now confirmed", function () {
    expect(res.getBody().status).to.equal("confirmed");
  });
}`}</CodeBlock>
    <ol>
      <li>{da ? 'Første assertion tjekker HTTP-statuskoden 200.' : 'The first assertion checks for HTTP status 200.'}</li>
      <li>{da ? 'Anden assertion sammenligner ID’et i svaret med det, Bruno gemte fra kald 02. ' : 'The second assertion compares the response ID with the one Bruno saved in request 02. '}<code>{id}</code>{da ? ' bruges i URL’en, og ' : ' goes in the URL, and '}<code>bru.getVar("reservationId")</code>{da ? ' læser samme værdi i JavaScript.' : ' reads the same value in JavaScript.'}</li>
      <li>{da ? 'Tredje assertion tjekker, at reservationens status i JSON er confirmed.' : 'The third assertion checks that the reservation status in the JSON is confirmed.'}</li>
    </ol>
    <p>{da ? 'Hvis 05 fejler, så tjek først, at 01 og 02 begge gav 201, og at svaret fra hvert kald indeholdt sit ID. Kør fra 01 igen for at få en ny billet og nye ID’er. Et forventet 409 i kald 03 eller 04 er en bestået test, når fejlkoden i JSON også passer.' : 'If 05 fails, first check that 01 and 02 both returned 201 and that each response contained its ID. Run again from 01 for a fresh ticket and IDs. An expected 409 in request 03 or 04 passes when the JSON error code also matches.'}</p>
    <p><a href="https://blog.usebruno.com/bruno-tutorial">{da ? 'Brunos guide til scripts, variabler og tests' : 'Bruno’s guide to scripts, variables and tests'}</a></p>
    <details>
      <summary>{da ? 'Se de faktiske svar fra én Docker-kørsel' : 'Inspect actual responses from one Docker run'}</summary>
      <p>{da ? '01 New run oprettede salget med ' : '01 New run created the sale with '}<code>{'{"available":1}'}</code>.
        {' '}{da ? 'Run-ID’et peger på salget. Almas separate reservations-ID går igen i bekræftelsen og kvitteringen.' : 'The run ID identifies the sale. Alma’s separate reservation ID reappears in both the confirmation and the receipt.'}</p>
      <h4>01 · POST /api/runs</h4>
      <CodeBlock language="json">{'{"runId":"4129edd8-1d12-4102-bf82-141e73d6d1cd","available":1,"unitPrice":350,"currency":"DKK"}'}</CodeBlock>
      <h4>02 · Alma · HTTP 201</h4>
      <CodeBlock language="json">{'{"reservationId":"be933cc8-d4f8-4371-8ae7-66af00963fbf","guest":"Alma","status":"reserved","available":0}'}</CodeBlock>
      <h4>03 · Noah · HTTP 409</h4>
      <CodeBlock language="json">{'{"code":"sold_out","available":0}'}</CodeBlock>
      <h4>05 · Alma · HTTP 200</h4>
      <CodeBlock language="json">{'{"reservationId":"be933cc8-d4f8-4371-8ae7-66af00963fbf","status":"confirmed"}'}</CodeBlock>
      <h4>06 · Alma · HTTP 200</h4>
      <CodeBlock language="json">{'{"reservationId":"be933cc8-d4f8-4371-8ae7-66af00963fbf","guest":"Alma","quantity":1,"amount":350,"currency":"DKK"}'}</CodeBlock>
    </details>
    <p>{da ? 'Linjernes assertioner fra 06 Receipt.bru knytter det aktuelle svar til variablen, som blev gemt ved reservationen.' : 'These assertions from 06 Receipt.bru link this response to the variable captured when Alma reserved.'}</p>
    <CodeBlock language="javascript">{`const receipt = res.getBody();
expect(receipt.reservationId).to.equal(bru.getVar("reservationId"));
expect(receipt.guest).to.equal("Alma");
expect(receipt.quantity).to.equal(1);
expect(receipt.amount).to.equal(350);
expect(receipt.currency).to.equal("DKK");`}</CodeBlock>
    <h3 id="bruno-advanced">{da ? 'Hvad sker der, hvis Alma bekræfter to gange?' : 'What happens if Alma confirms twice?'}</h3>
    <p>{da ? 'Højreklik på mappen ' : 'Right-click the '}<code>advanced</code>{da ? ' i den samme collection, og vælg Run. Mappen opretter sit eget salg med to billetter. Alma og Noah reserverer én hver og får hvert sit reservations-ID.' : ' folder in the same collection and choose Run. The folder starts its own sale with two tickets. Alma and Noah reserve one each and receive distinct reservation IDs.'}</p>
    <p>{da ? 'Forestil dig, at Alma mister forbindelsen, efter at serveren har bekræftet hendes køb. Er det sikkert at sende bekræftelsen igen? Følg hendes reservations-ID gennem det gentagne kald, og sammenlign kvitteringerne før og efter. Begge skal vise samme reservation, én billet og 350 DKK. Tjek derefter Noahs reservation. Den skal stadig stå som reserved, indtil han selv bekræfter. Det sidste lageropslag skal vise nul ledige billetter.' : 'Imagine Alma loses her connection just after the server confirms the purchase. Is it safe to send the confirmation again? Follow her reservation ID through the retry and compare the receipts before and after. Both should show the same reservation, one ticket and DKK 350. Then check Noah’s reservation. It should still be reserved until he confirms it himself. The final stock check should show zero tickets available.'}</p>
    <p>{da ? 'Med Bruno CLI kan du køre mappen fra collectionens rod med ' : 'From the collection root, run the folder with Bruno CLI using '}<code>bru run advanced</code>{da ? '. Kør begge forløb med ' : '. To run both flows, use '}<code>bru run</code>.</p>
    <LabDownload lang={lang}>{'docker compose run --rm bruno'}</LabDownload>
  </>
}

function Pipeline({ lang }: Props) {
  const da = lang === 'da'
  return <>
    <p><a href="/rapporter/bruno.html">{da ? 'Se testrapporten fra det deployede Festival-API' : 'View the test report for the deployed Festival API'}</a></p>
    <h3>{da ? 'To kørsler af samme kontrol' : 'Two runs of the same check'}</h3>
    <DataTable caption={da ? 'Undervisningseksempel. Begge revisioner får et friskt salg.' : 'Teaching example. Each revision uses a fresh sale.'} columns={[da ? 'Trin' : 'Step', da ? 'A · forkert forventning' : 'A · wrong expectation', da ? 'B · rettet forventning' : 'B · corrected expectation']} rows={[
      ['API + PostgreSQL', da ? 'Klar' : 'Ready', da ? 'Klar' : 'Ready'],
      ['NUnit', da ? 'Bestået' : 'Passed', da ? 'Bestået' : 'Passed'],
      ['Bruno · Alma receives her receipt', 'HTTP 200 · 350 ≠ 351', 'HTTP 200 · 350 = 350'],
      ['Release', da ? 'Stoppet' : 'Blocked', da ? 'Klar til næste trin' : 'Ready for next step'],
    ]} />
    <p>{da ? 'I dette eksempel er salgskravet 350 DKK. Den observerede pris er rigtig, men testen forventer 351. Kontrollér altid kravet før du beslutter, om produktionskoden eller testen skal ændres.' : 'The agreed sale price in this example is DKK 350. The observed amount is correct, but the assertion expects 351. Check the requirement before deciding whether to fix production code or the test.'}</p>
    <CodeBlock language="text">{'06 Receipt · HTTP 200\nThe receipt amount matches the expected ticket price\nexpected 350 to equal 351'}</CodeBlock>
    <p>{da ? 'Den manuelle kørsel har valget ' : 'The manual workflow offers the option '}<strong>Expect DKK 351 to demonstrate a failing receipt test</strong>.
      {' '}{da ? 'Det ændrer forventningen i runnerens arbejdskopi, så samme commit kan sammenlignes med og uden den tilsigtede fejl.' : 'It changes the expectation in the runner’s working copy so the same commit can be compared with and without the deliberate failure.'}
      {' '}<a href="https://github.com/Mercantech/SoftwareTest/actions/workflows/festival.yml">{da ? 'Se kørsler af Festival lab i GitHub Actions' : 'View Festival lab runs in GitHub Actions'}</a>.
    </p>
    <LabDownload lang={lang}>{'docker compose run --rm integration\ndocker compose run --rm bruno'}</LabDownload>
    <p>{da ? 'I GitHub Actions kan et separat release-job afhænge af testjobbet med ' : 'In GitHub Actions, a separate release job can require the test job with '}<code>needs: test</code>. {da ? 'Lad fejl i tests blive synlige for jobbet. Gem rapporter i et separat trin, som også kører ved fejl.' : 'Let test failures propagate to the job. Publish reports in a separate step that also runs on failure.'}</p>
  </>
}

function Performance({ lang }: Props) {
  const da = lang === 'da'
  return <>
    <h3>{da ? 'To kørsler af salgsåbningen' : 'Two runs of the same opening'}</h3>
    <DataTable caption={da ? 'Illustrative data til aflæsning. Tallene er ikke målt på laboratoriet.' : 'Illustrative data for interpretation. These are not measurements from the lab.'} columns={[
      da ? 'Gæster' : 'Guests', da ? 'Kald/s' : 'Req/s', da ? 'Svar p95' : 'Response p95', da ? 'DB-ventetid p95' : 'DB wait p95', '201', '409 sold_out', da ? 'Uventede fejl' : 'Unexpected errors',
    ]} rows={[[50, 45, '180 ms', '40 ms', 1, 49, 0], [200, 47, '950 ms', '720 ms', 1, 199, 0]]} />
    <p>{da ? 'Fire gange så mange gæster giver kun to ekstra svar pr. sekund. p95 stiger 770 ms. De to p95-værdier er beregnet hver for sig, så du kan ikke trække DB p95 fra svar p95 for at finde den enkelte gæsts øvrige tid.' : 'Four times as many guests add only two responses per second. The p95 increases by 770 ms. The two p95 values were calculated separately, so subtracting DB p95 from response p95 does not give the remainder of an individual guest’s latency.'}</p>
    <Explore lang={lang} prompt={da ? 'Hvilke data vil du undersøge nu?' : 'Which evidence would you inspect next?'} choices={[
      { label: da ? 'Følg det samme langsomme kald' : 'Trace the same slow request', result: da ? 'Sammenhold request-ID, poolventetid og PostgreSQLs wait_event for en langsom reservation. En ventende forbindelse og en database-rækkelås kræver forskellige rettelser.' : 'Correlate the request ID, connection-pool wait and PostgreSQL wait_event for one slow reservation. Waiting for a free connection and waiting for a row lock require different fixes.' },
      { label: da ? 'Tæl alle 409 som fejl' : 'Count all 409s as failures', result: da ? '199 forventede afslag ved 200 forsøg viser her, at den sidste billet er beskyttet. Rapportér dem separat fra timeouts og uventede serverfejl. Genlæs den gemte reservation.' : 'Here, 199 expected rejections out of 200 attempts are consistent with protecting the last ticket. Report them separately from timeouts and unexpected server errors. Reread the stored reservation.' },
    ]} />
  </>
}

function UX({ lang }: Props) {
  const da = lang === 'da'
  return <>
    <h3>{da ? 'Fra observation til ændring' : 'From observation to change'}</h3>
    <DataTable caption={da ? 'Illustrativ observation ved indgangen' : 'Illustrative observation at the gate'} columns={[da ? 'I noterne' : 'In the notes', da ? 'Eksempel' : 'Example']} rows={[
      [da ? 'Observation' : 'Observation', da ? 'Gæsten viser skærmen med “Reserveret” til kontrolløren.' : 'The guest shows the steward the screen labelled “Reserved”.'],
      [da ? 'Fortolkning' : 'Interpretation', da ? 'Måske blev reservationen forstået som et køb. Spørg hvad gæsten mener, der skete.' : 'The guest may interpret a reservation as a purchase. Ask what they think happened.'],
      [da ? 'Ny prøve' : 'Retest', da ? 'Vis næste deltager samme situation med knappen “Bekræft køb”. Finder gæsten kvitteringen uden hjælp?' : 'Show the next participant the same situation with a “Confirm purchase” button. Do they find the receipt unaided?'],
    ]} />
    <FieldNotes lang={lang} storageKey="festival-ux-v1" fields={da
      ? ['Hvad gjorde eller sagde gæsten?', 'Hvad kan det betyde?', 'Hvilken ændring og gentest vil du afprøve?']
      : ['What did the guest do or say?', 'What might that mean?', 'Which change and retest will you try?']} />
  </>
}

export function FestivalLabActivity({ slug, lang }: Props & { slug: ReadingSlug }) {
  const Activity = {
    oversigt: OverviewMap, testplan: PlanWorkshop, metodikker: Methods, unit: UnitExample,
    integration: Integration, release: ReleaseReports, 'bruno-e2e': Bruno,
    'ci-cd': Pipeline, performance: Performance, ux: UX,
  }[slug]
  return <Activity lang={lang} />
}
