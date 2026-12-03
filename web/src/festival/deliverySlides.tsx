import type { LessonSlide } from '../components/PresentMode'
import type { Lang } from '../i18n/LanguageContext'
import { FestivalDemo } from './FestivalDemo'
import type { SlideBuilder } from './festivalSlides'
import { Explore, Scene, Steps, type Translate } from './slideElements'

export function deliverySlides(id: string, lang: Lang, slide: SlideBuilder, t: Translate): readonly LessonSlide[] {
  const para = (da: string, en: string) => <p>{t(da, en)}</p>
  switch (id) {
    case 'release':
      return [
        slide('Åbner vi billetsalget?', 'Do we open ticket sales?', para('Festivalens salg åbner om en time. Prisreglerne er grønne. I den seneste prøve fik to gæster hver en reservation til den sidste billet. Hvilket krav afgør beslutningen?', 'Festival sales open in an hour. Pricing tests are green. In the latest trial two guests each received a reservation for the last ticket. Which requirement determines the decision?')),
        slide('To rapporter på releasebordet', 'Two reports at the release meeting', <Explore lang={lang}
          prompt={t('Vælg en rapport, og sammenhold beslutningen med testplanen.', 'Choose a report and relate the decision to the test plan.')}
          choices={[
            { label: t('A · To reservationer', 'A · Two reservations'), result: t('Vent. Dobbeltsalg bryder kravet om højst én vinder. Gem begge ID’er og gentag samtidighedstesten efter rettelsen.', 'Hold the release. A double sale violates the single-winner requirement. Keep both IDs and repeat the concurrency test after the fix.') },
            { label: t('B · Én reservation', 'B · One reservation'), result: t('Lagerfejlen er rettet og genafprøvet. Der er stadig usikkerhed om, hvorvidt gæsten forstår kvitteringen. Aftal, hvem der undersøger det før eller efter åbning.', 'The stock defect was fixed and retested. Whether guests understand the receipt is still uncertain. Agree who will assess it before or after opening.') },
          ]} />, true),
        slide('Skriv beslutningen, så den kan ændres', 'Write a decision you can revisit', <Steps rows={[
          [t('Krav', 'Requirement'), t('Der må være højst én vinder pr. sidste billet.', 'At most one guest may win the last ticket.')],
          [t('Bevis', 'Evidence'), t('Gem testkørsel, de faktiske svar og antallet af reservationer efter genlæsning.', 'Keep the run, actual responses and the stored reservation count after rereading.')],
          [t('Næste skridt', 'Next step'), t('Åbn først efter den aftalte genprøve. Hvis salget åbnes med en UX-usikkerhed, så navngiv en ansvarlig og den observation, der udløser handling.', 'Open only after the agreed retest. If sales open with a UX uncertainty, name an owner and the observation that should trigger action.')],
        ]} />),
      ]
    case 'bruno-e2e':
      return [
        slide('Følg ID’et hele vejen', 'Follow the ID all the way through', <><p><img src="/images/brands/bruno.png" alt="Bruno" className="festival-slide-logo" />{t('Én collection følger det samme køb gennem flere HTTP-kald.', 'One collection follows the same purchase across HTTP requests.')}</p>
          <Steps rows={[
            [t('Gæstens mål', 'Guest goal'), t('Alma skal kunne hente sin kvittering. Noah skal få et forståeligt sold_out-svar.', 'Alma must be able to retrieve her receipt. Noah must get the expected sold_out response.')],
            [t('Bevis fra API’et', 'API evidence'), t('Brug det ID, serveren returnerer. Kontrollér både statuskoder og de værdier, der forbinder svarene.', 'Use the ID the server returns. Check status codes and the values that link the responses.')],
          ]} /></>),
        slide('Opret et nyt salg for hver kørsel', 'Create a fresh sale for every run', <><pre><code>{'POST /api/runs → 201 Created\n{\n  "runId": "4129edd8-1d12-4102-bf82-141e73d6d1cd",\n  "available": 1, "unitPrice": 350, "currency": "DKK"\n}'}</code></pre>
          {para('Svar fra en gennemkørt lokal handel. Collectionen gemmer runId. Næste kørsel får sit eget salg med én ledig billet.', 'Response from a completed local run. The collection saves runId. The next run gets a separate sale with one available ticket.')}</>),
        slide('Samme URL, to gæster', 'Same URL, two guests', <><pre><code>{'POST /api/runs/{{runId}}/reservations'}</code></pre>
          <Steps rows={[
            ['X-Guest: Alma', t('201 Created. Gem reservationId fra svaret til senere kald. Kontrollér status reserved og available = 0.', '201 Created. Save reservationId from the response for later requests. Check status reserved and available = 0.')],
            ['X-Guest: Noah', t('409 Conflict. Kontrollér code = sold_out og available = 0. En forventet afvisning er en bestået test.', '409 Conflict. Check code = sold_out and available = 0. An expected rejection is a passing test.')],
          ]} /></>),
        slide('Bekræft og genlæs kvitteringen', 'Confirm and reread the receipt', <>
          {para('POST …/{{reservationId}}/confirm bekræfter Almas køb. GET …/{{reservationId}}/receipt gav følgende kvittering i samme lokale kørsel.', 'POST …/{{reservationId}}/confirm confirms Alma’s purchase. GET …/{{reservationId}}/receipt returned this receipt in the same local run.')}
          <pre><code>{'{\n  "reservationId": "be933cc8-d4f8-4371-8ae7-66af00963fbf",\n  "guest": "Alma", "quantity": 1,\n  "amount": 350, "currency": "DKK"\n}'}</code></pre>
        </>),
        slide('Et HTTP 200 kan stadig være rødt', 'An HTTP 200 can still fail', <Explore lang={lang}
          prompt={t('Testpakken returnerer 350 DKK. Hvad sker der, når man ændrer den forventede værdi i testen?', 'The kit returns DKK 350. What happens when you change the expected value in the test?')}
          choices={[
            { label: t('Forvent 350', 'Expect 350'), result: t('Assertions på ID, antal, beløb og valuta kan alle bestå. Det viser, at netop Almas kvittering blev hentet.', 'The assertions on ID, quantity, amount and currency can all pass. They establish that this is Alma’s receipt.') },
            { label: t('Forvent 351', 'Expect 351'), result: t('HTTP 200. Bruno rapporterede “expected 350 to equal 351”. Seks af grundøvelsens syv kald bestod. Gendan 350 og genkør med et nyt runId.', 'HTTP 200. Bruno reported “expected 350 to equal 351”. Six of the seven basic requests passed. Restore 350 and rerun with a fresh runId.') },
          ]} />, true),
        slide('Fra storskærm til Bruno', 'From the projector to Bruno', <><pre><code>{'docker compose up -d --build --wait\ndocker compose run --rm bruno'}</code></pre>
          {para('Kør fra den udpakkede festivalpakke. I Bruno på computeren åbner du mappen bruno, vælger local og kører collectionen i den viste rækkefølge. Kommandoen ovenfor kører samme collection i CLI.', 'Run from the extracted festival kit. In the desktop app, open the bruno folder, select local and run the collection in sequence. The command above runs the same collection in the CLI.')}
          <a download href="/downloads/festival-lab.zip">{t('Hent festivalpakken med API og collection', 'Download the festival API and collection')}</a></>),
      ]
    case 'ci-cd':
      return [
        slide('Hvilken kode fik grønt lys?', 'Which code was cleared for release?', para('En ændring i kvitteringens beløb kan efterlade alle HTTP-kald med status 200. Byg den aktuelle revision, start dens API og lad en assertion afgøre, om release-trinnet må fortsætte.', 'A change to the receipt amount can leave every HTTP call returning 200. Build the current revision, start its API and let an assertion decide whether release can proceed.')),
        slide('Fra commit til beslutning', 'From commit to release decision', <Steps rows={[
          ['1 · .NET', t('Byg den ændrede revision. Kør unit tests og integrationstesten mod PostgreSQL.', 'Build the changed revision. Run unit tests and the PostgreSQL integration test.')],
          ['2 · Bruno', t('Vent på det startede API. Collectionens første request opretter et separat salg, så gamle reservationer ikke forurener kørslen.', 'Wait for the running API. The first collection request creates an independent sale so old reservations cannot contaminate the run.')],
          ['3 · Release', t('Stop ved en fejlet assertion. Gem log og revision, så en makker kan gentage forsøget.', 'Stop on a failed assertion. Keep the log and revision so another developer can repeat the run.')],
        ]} />),
        slide('Sammenlign de to CLI-kørsler', 'Compare the two CLI runs', <Explore lang={lang} prompt={t('Festivalpakken gav 6/7 med ændret forventning og 7/7 med den korrekte værdi. Hvilket resultat må gå videre i CI?', 'The kit produced 6/7 with the changed expectation and 7/7 with the correct value. Which result may proceed in CI?')} choices={[
          { label: t('Forventet 351, faktisk 350', 'Expected 351, actual 350'), result: t('Stop. Find kvitteringsrequesten og læs forventningen. Hvis testen er ændret ved en fejl, ret den med udgangspunkt i kravet om 350 DKK.', 'Stop. Find the receipt request and read the assertion. If the test expectation was changed by mistake, correct it against the DKK 350 requirement.') },
          { label: t('Forventet 350, faktisk 350', 'Expected 350, actual 350'), result: t('Beløbet består. Release må fortsætte, når også de øvrige checks for denne revision er grønne.', 'The amount passes. Release may proceed once the remaining checks on the same revision are also green.') },
        ]} />, true),
        slide('Gentag det første røde trin', 'Repeat the first failing step', <><pre><code>docker compose run --rm bruno</code></pre>{para('Brug samme revision og collection lokalt. Sammenhold requestnavn, runId, forventning og faktisk værdi. Gentag efter rettelsen med en helt ny kørsel.', 'Use the same revision and collection locally. Compare the request name, runId, expectation and actual value. Repeat with a fresh run after the fix.')}</>),
      ]
    case 'performance':
      return [
        slide('Hvad sker der, når salget åbner?', 'What happens as sales open?', para('En hurtig server kan stadig sælge den samme billet to gange. Mål både, hvor længe gæsten venter, og hvor mange reservationer der faktisk blev accepteret.', 'A fast server can still sell one ticket twice. Measure both the guest’s wait and the number of reservations actually accepted.')),
        slide('Mere trafik, næsten samme gennemløb', 'More traffic, nearly the same throughput', <table className="festival-slide-table">
          <caption>{t('Illustrative data fra to friske salg', 'Illustrative data from two fresh sales')}</caption>
          <thead><tr>{[t('Samtidige gæster', 'Concurrent guests'), t('Kald/s', 'Req/s'), t('Svar p95', 'Response p95'), t('DB-ventetid p95', 'DB wait p95')].map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody><tr><td>50</td><td>45</td><td>180 ms</td><td>40 ms</td></tr><tr><td>200</td><td>47</td><td>950 ms</td><td>720 ms</td></tr></tbody>
        </table>),
        slide('Hvad kan p95 fortælle?', 'What can p95 tell us?', <Explore lang={lang} prompt={t('Vælg, hvad der skal undersøges nærmere.', 'Choose what to investigate next.')} choices={[
          { label: t('950 ms ved p95', '950 ms at p95'), result: t('Mindst 95 % af de målte kald blev afsluttet inden for ca. 950 ms. De langsomste kald kan tage væsentligt længere tid.', 'At least 95% of the measured requests finished within about 950 ms. The slowest requests may take substantially longer.') },
          { label: t('720 ms i DB-ventetid', '720 ms DB wait'), result: t('Databaseventen er en hypotese. Mål kø efter forbindelser, rækkelåse og queryvarighed for de samme kald, før du konkluderer.', 'Database contention is a hypothesis. Measure connection queueing, row locks and query duration for the same requests before concluding.') },
        ]} />, true),
        slide('Tæl de rigtige svar', 'Count the right outcomes', <Steps rows={[
          [t('50 forsøg', '50 attempts'), t('1 reservation, 49 forventede sold_out, 0 uventede fejl.', '1 reservation, 49 expected sold_out responses, 0 unexpected failures.')],
          [t('200 forsøg', '200 attempts'), t('1 reservation, 199 forventede sold_out, 0 uventede fejl.', '1 reservation, 199 expected sold_out responses, 0 unexpected failures.')],
          [t('Efter kørslen', 'After the run'), t('Genlæs lager 0 og præcis én reservation. En graf over svartid alene kan skjule et dobbeltsalg.', 'Reread zero stock and exactly one reservation. A latency graph alone can hide a double sale.')],
        ]} />),
      ]
    case 'ux':
      return [
        slide('Find det, du skal vise ved indgangen', 'Find what you need to show at the gate', <Scene src="/images/festival-gate.webp" alt={t('Festivalgæster ved indgangen med telefonerne fremme.', 'Festival guests holding their phones at the entrance.')}>
          {para('Giv gæsten denne opgave, og lad personen tænke højt. Undgå at pege på knappen eller bruge ordet kvittering i opgaven.', 'Give the guest this task and let them think aloud. Avoid pointing to a button or using the word receipt in the task.')}
        </Scene>),
        slide('Se salget gennem gæstens øjne', 'See the sale through the guest’s eyes', <FestivalDemo lang={lang} />, true),
        slide('Adskil observation og fortolkning', 'Separate observation from interpretation', <Steps rows={[
          [t('Observation', 'Observation'), t('Eksempel: Gæsten stopper ved »Reserveret« og viser skærmen til kontrolløren.', 'Example: the guest stops at “Reserved” and shows the screen to the steward.')],
          [t('Fortolkning', 'Interpretation'), t('Gæsten kan have læst reservationen som et afsluttet køb. Spørg: Hvad mener du, der er sket?', 'The guest may have interpreted a reservation as a completed purchase. Ask: what do you think happened?')],
          [t('Ny prøve', 'Retest'), t('Gør næste handling tydelig med »Bekræft køb«. Giv en ny gæst samme opgave og se, om kvitteringen findes.', 'Make the next action explicit with “Confirm purchase”. Give a new guest the same task and observe whether they find the receipt.')],
        ]} />),
        slide('Hvad tror Noah, der skete?', 'What does Noah think happened?', para('Giv udsolgt-forløbet til en anden gæst. Notér deres egne ord om reservation, betaling og næste skridt. Sammenhold observationen med systemets faktiske svar til Noah.', 'Give the sold-out path to a different guest. Record their own words about reservation, payment and next steps. Compare that observation with the actual response Noah received.')),
      ]
    default:
      return []
  }
}
