import type { ReactNode } from 'react'
import type { Lang } from '../i18n/LanguageContext'
import type { LessonSlide } from '../components/PresentMode'
import { getModuleNav } from '../data/lessons'
import { FestivalDemo } from './FestivalDemo'
import { Explore, Scene, Steps, type Translate } from './slideElements'
import { deliverySlides } from './deliverySlides'

export type SlideBuilder = (da: string, en: string, content: ReactNode, retain?: boolean) => LessonSlide

export function getFestivalSlides(id: string, lang: Lang): readonly LessonSlide[] {
  const t: Translate = (da, en) => lang === 'da' ? da : en
  const section = id === 'festival' ? t('Festivalens sidste billet', 'The last festival ticket') :
    getModuleNav('test').items.find(item => item.slug === id)?.label[lang]
  const slide: SlideBuilder = (da, en, content, retain) => ({ title: t(da, en), section, content, retain })
  const para = (da: string, en: string) => <p>{t(da, en)}</p>
  const opening = <Scene src="/images/festival-opening.webp" alt={t('Illustration af to festivalgæster med deres telefoner ved salgsstart.', 'Illustration of two festival guests looking at their phones as ticket sales open.')}>
    {para('Begge telefoner viser én ledig billet til 350 kr. Alma trykker først. Hvad kan Noah regne med et øjeblik senere?', 'Both phones show one ticket available for DKK 350. Alma taps first. What can Noah count on a moment later?')}
  </Scene>
  const demo = () => <FestivalDemo lang={lang} />
  const boundary = <Explore lang={lang}
    prompt={t('Hvor mange billetter er der, lige før Alma forsøger at reservere én?', 'How many tickets are available just before Alma tries to reserve one?')}
    choices={[
      { label: '0', result: t('Afvis reservationen. Lageret skal stadig være 0. En fejl her kan gøre lageret negativt.', 'Reject the reservation. Stock must remain at 0. A bug here could leave negative stock.') },
      { label: '1', result: t('Acceptér den sidste billet. Lageret går fra 1 til 0. En betingelse som available > 1 ville fejlagtigt afvise Alma.', 'Accept the last ticket. Stock falls from 1 to 0. A condition such as available > 1 would wrongly reject Alma.') },
      { label: '2', result: t('Acceptér reservationen og efterlad 1 billet til næste gæst. Dette tilfælde alene opdager ikke fejlen ved præcis én.', 'Accept the reservation and leave one ticket for the next guest. This case alone misses a bug at exactly one.') },
    ]} />
  switch (id) {
    case 'festival':
      return [
        slide('To gæster. Én billet.', 'Two guests. One ticket.', opening),
        slide('Hvem står med billetten?', 'Who ends up with the ticket?', demo(), true),
        slide('Læs salget i tre spor', 'Read the sale in three tracks', <Steps rows={[
          [t('Almas skærm', 'Alma’s screen'), t('»Reserveret« betyder, at billetten holdes til hende. Først efter bekræftelsen kan hun hente kvitteringen.', '“Reserved” means the ticket is being held. Only after confirmation can she collect her receipt.')],
          [t('API-svar', 'API response'), t('Alma får 201 og et reservations-ID. Noah får 409 sold_out. Begge svar følger reglen.', 'Alma gets 201 and a reservation ID. Noah gets 409 sold_out. Both responses satisfy the rule.')],
          [t('Lager', 'Stock'), t('Den ene ledige billet bliver reserveret én gang. Bekræftelsen skal ikke trække den fra igen.', 'The one available ticket is reserved once. Confirmation must not subtract it a second time.')],
        ]} />),
        slide('Hvor vil en test fange fejlen?', 'Where would a test catch the bug?', <Explore lang={lang}
          prompt={t('Vælg en hændelse fra salget.', 'Pick an incident from the sale.')}
          choices={[
            { label: t('Tom ordre', 'Empty order'), result: t('Unit testing · Kald Order.Submit() på en tom ordre. Kontrollér både undtagelsen og Draft.', 'Unit testing · Call Order.Submit() on an empty order. Check both the exception and Draft.') },
            { label: t('To vindere', 'Two winners'), result: t('Integrationstest · Send to overlappende kald og læs de gemte rækker fra en ny EF Core-kontekst.', 'Integration testing · Send two overlapping requests and read the stored rows from a fresh EF Core context.') },
            { label: t('Forkert beløb', 'Wrong amount'), result: t('Bruno · Følg reservations-ID’et gennem hele API-forløbet. Kvitteringen skal vise 1 billet og 350 DKK.', 'Bruno · Follow the reservation ID through the API. The receipt must show 1 ticket and DKK 350.') },
          ]} />, true),
        slide('Fra krav til release', 'From requirement to release', <Steps rows={[
          [t('Plan og metode', 'Plan and method'), t('Aftal, hvornår lageret går fra 1 til 0. Test både grænsen og rækkefølgen af reservation og køb.', 'Agree when stock moves from 1 to 0. Test the boundary and the order of reservation and purchase.')],
          ['CI/CD', t('Gentag den samme collection på nye testdata. En forkert kvittering stopper releasen.', 'Repeat the same collection against fresh data. An incorrect receipt blocks the release.')],
          [t('Beslutning', 'Decision'), t('Hvis to gæster fik den sidste billet, skal salget vente. Et grønt prisresultat kan ikke opveje dobbeltsalg.', 'If two guests got the last ticket, opening must wait. A passing price test cannot compensate for a double sale.')],
        ]} />),
        slide('Kan Alma komme gennem porten?', 'Can Alma get through the gate?', <Scene src="/images/festival-gate.webp" alt={t('Festivalgæster ved indgangen, hvor billetten skal vises.', 'Festival guests at the entrance where tickets are checked.')}>
          {para('Under belastning måler vi ventetid og tæller reservationer. Ved indgangen giver vi gæsten én opgave: Find det, du skal vise. Hvad fortæller hver undersøgelse?', 'Under load we measure waiting time and count reservations. At the gate we give the guest one task: find what you need to show. What does each investigation tell us?')}
        </Scene>),
      ]
    case 'oversigt':
      return [
        slide('Hvad ved Almas telefon?', 'What does Alma’s phone know?', opening),
        slide('Følg reservationen', 'Follow the reservation', <Steps rows={[
          ['Blazor', t('Gæsten vælger Reservér. Den viste lagerstatus er et øjebliksbillede.', 'The guest chooses Reserve. The displayed stock is a snapshot.')],
          ['Web API', t('Serveren forsøger at reservere billetten og returnerer enten et reservations-ID eller sold_out.', 'The server tries to reserve the ticket and returns a reservation ID or sold_out.')],
          ['PostgreSQL', t('Lagerændring og reservation skal gemmes sammen. Svaret skal passe til det, der faktisk blev gemt.', 'The stock change and reservation must be saved together. The response must match what was stored.')],
        ]} />),
        slide('Stop før bekræftelsen', 'Pause before confirmation', demo(), true),
        slide('Vælg beviset', 'Choose the evidence', <Explore lang={lang}
          prompt={t('Hvad vil vi vide efter reservationen?', 'What do we want to know after reservation?')}
          choices={[
            { label: t('Hvem vandt?', 'Who won?'), result: t('Sammenhold reservations-ID’et i 201-svaret med ejeren i databasen.', 'Match the reservation ID in the 201 response to its owner in the database.') },
            { label: t('Er der købt?', 'Was it bought?'), result: t('Hent kvitteringen. Før bekræftelsen giver API’et 409 not_confirmed. Lager 0 beviser kun, at billetten er holdt.', 'Fetch the receipt. Before confirmation the API returns 409 not_confirmed. Zero stock proves only that the ticket is held.') },
            { label: t('Hvem må se den?', 'Who may see it?'), result: t('Alma skal kunne se sin egen kvittering. Noah skal afvises af API’et, også selv om han kender reservations-ID’et.', 'Alma may view her own receipt. The API must decline Noah even if he knows the reservation ID.') },
          ]} />, true),
      ]
    case 'testplan':
      return [
        slide('Gør »ingen dobbeltsalg« testbart', 'Make “no double sales” testable', para('Et salg åbner med én billet. Efter to forsøg må højst én gæst have en reservation. Hvordan ser man forskel på en reservation og et bekræftet køb?', 'A sale opens with one ticket. After two attempts, at most one guest may hold a reservation. How do you tell a reservation from a confirmed purchase?')),
        slide('En makker skal kunne gentage testen', 'A peer must be able to repeat the test', <Steps rows={[
          [t('Start', 'Given'), t('Nyt salg, 1 billet til 350 DKK, ingen reservationer. Begge gæster har salget åbent.', 'A fresh sale with 1 ticket at DKK 350 and no reservations. Both guests have the sale open.')],
          [t('Handling', 'When'), t('Alma reserverer. Noah forsøger derefter. Alma bekræfter sin reservation og henter kvitteringen.', 'Alma reserves. Noah tries next. Alma confirms her reservation and retrieves the receipt.')],
          [t('Forventning', 'Then'), t('Efter første kald er lageret 0. Noah får sold_out. Kvitteringen har Almas reservations-ID, antal 1 og 350 DKK.', 'After the first request stock is 0. Noah gets sold_out. The receipt carries Alma’s reservation ID, quantity 1 and DKK 350.')],
        ]} />),
        slide('Hvilket krav blev brudt?', 'Which requirement was broken?', <Explore lang={lang} prompt={t('Undersøg to tænkte observationer.', 'Explore two hypothetical observations.')} choices={[
          { label: t('To reservations-ID’er', 'Two reservation IDs'), result: t('Kritisk lagerfejl. Kontrollér, om begge reservationer blev gemt. Markér kravet om én vinder som fejlet.', 'Critical stock failure. Check whether both reservations were stored. Mark the single-winner requirement as failed.') },
          { label: t('Kvitteringen kommer sent', 'The receipt appears late'), result: t('Pengene kan stemme, mens gæsten tror, at købet fejlede. Mål ventetiden og observer, om gæsten prøver igen.', 'The amount can be right while the guest believes checkout failed. Measure the delay and observe whether the guest retries.') },
        ]} />, true),
        slide('Knyt resultatet til kravet', 'Tie the result to the requirement', para('Skriv testens navn, forventning, faktisk svar og reservations-ID i rapporten. To kald efter hinanden beviser forløbet. Kravet om højst én vinder under samtidighed skal også have en test med overlappende kald.', 'Record the test name, expectation, actual response and reservation ID. Sequential requests establish the flow. The single-winner requirement under concurrency also needs a test with overlapping requests.')),
      ]
    case 'metodikker':
      return [
        slide('Hvor ligger lagergrænsen?', 'Where is the stock boundary?', boundary, true),
        slide('Prøv at købe i en anden rækkefølge', 'Try buying in a different order', <Explore lang={lang} prompt={t('Hvilket skridt tager Alma først?', 'Which step does Alma take first?')} choices={[
          { label: t('Reservér og bekræft', 'Reserve then confirm'), result: t('En gyldig reservation kan bekræftes. Brug samme ID til at hente kvitteringen.', 'An existing reservation can be confirmed. Use the same ID to retrieve the receipt.') },
          { label: t('Bekræft uden reservation', 'Confirm without reserving'), result: t('Der er ingen gyldig reservation at bekræfte. Forvent en afvisning og ingen kvittering.', 'There is no valid reservation to confirm. Expect a rejection and no receipt.') },
          { label: t('Hent kvitteringen først', 'Fetch the receipt early'), result: t('Efter reservation, men før bekræftelse: 409 not_confirmed. Reservationen må ikke ændre tilstand af at blive læst.', 'After reservation but before confirmation: 409 not_confirmed. Reading a reservation must not change its state.') },
        ]} />, true),
        slide('To fejl kræver to tests', 'Two bugs need two tests', <Steps rows={[
          [t('Grænseværdier', 'Boundary values'), t('En fejlagtig betingelse afviser lager 1. Test 0, 1 og 2 med samme rækkefølge.', 'A wrong condition rejects stock 1. Try 0, 1 and 2 with the same sequence.')],
          [t('Tilstandsovergange', 'State transitions'), t('En fejl giver kvittering før bekræftelse. Hold antallet fast og ændr rækkefølgen.', 'A bug issues a receipt before confirmation. Keep stock fixed and change the order of actions.')],
        ]} />),
        slide('Find det mindste afslørende forsøg', 'Find the smallest revealing test', para('Hvis testen kun bruger to billetter og altid følger den gyldige købsrækkefølge, kan begge fejl overleve. Beskriv ét minimalt modbevis for hver fejl, før du vælger testdata.', 'If a test always uses two tickets and follows the valid purchase sequence, both bugs can survive. Describe one minimal counterexample for each bug before choosing test data.')),
      ]
    case 'integration':
      return [
        slide('To forbindelser ser den sidste billet', 'Two connections see the last ticket', para('Send to reservationsforsøg mod samme salg, så de overlapper. Her kan både Alma og Noah vinde. Testen må aldrig være afhængig af gæstens navn.', 'Send two reservation attempts against the same sale so they overlap. Either Alma or Noah can win. The test must never depend on the guest’s name.')),
        slide('Hvad skal ske i databasen?', 'What must happen in the database?', <Steps rows={[
          [t('Før', 'Before'), t('Opret et nyt salg med lager 1. Brug særskilte forbindelser til de to forsøg.', 'Create a fresh sale with stock 1. Use distinct connections for the two attempts.')],
          [t('Under', 'During'), t('Lad begge forsøg kæmpe om den samme række. Lagerændring og reservation hører til samme transaktion.', 'Let both attempts compete for the same row. The stock change and reservation belong in one transaction.')],
          [t('Efter', 'After'), t('Åbn en ny EF Core-kontekst. Læs lager, antal reservationer, ejer og reservations-ID direkte fra PostgreSQL.', 'Open a fresh EF Core context. Read stock, reservation count, owner and reservation ID from PostgreSQL.')],
        ]} />),
        slide('To HTTP-svar er ikke tilstrækkeligt', 'Two HTTP responses are not enough', <Explore lang={lang} prompt={t('Hvilken observation giver et bestået resultat?', 'Which observation would pass the test?')} choices={[
          { label: '201 + 409', result: t('Kun den ene halvdel af beviset. Hvis begge rækker blev gemt, har vi stadig dobbeltsalg.', 'Only half the evidence. If both rows were stored, there is still a double sale.') },
          { label: t('Én gemt række', 'One stored row'), result: t('Sammenhold også rækken med ID og ejer fra det vindende svar. Kontrollér, at den anden blev afvist og lageret er 0.', 'Also match that row to the winner’s ID and owner. Check that the other request was rejected and stock is 0.') },
        ]} />, true),
        slide('Genkør konkurrencen', 'Repeat the race', <><pre><code>docker compose run --rm integration</code></pre>{para('Brug festivalpakkens rod. På hver frisk kørsel skal én gæst vinde, én afvises og præcis én reservation bestå genlæsningen. I Brunos sekventielle flow vinder Alma hver gang.', 'Run from the root of the festival kit. On each fresh run one guest must win, one must be rejected, and exactly one reservation must survive the reread. In Bruno’s sequential flow Alma always wins.')}</>),
      ]
    default:
      return deliverySlides(id, lang, slide, t)
  }
}
