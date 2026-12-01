import type { Lang } from '../../i18n/LanguageContext'
import CodeBlock from '../../components/CodeBlock'
import type { LessonSlide } from '../../components/PresentMode'
import { Steps } from '../../festival/slideElements'
import { rejectEmptyOrder, setupCommands } from './unitOrderExamples'
import './unitOrderSlides.css'

export function getUnitOrderSlides(lang: Lang): readonly LessonSlide[] {
  const t = (da: string, en: string) => lang === 'da' ? da : en
  const p = (da: string, en: string) => <p>{t(da, en)}</p>
  const code = (source: string, language = 'csharp') => <CodeBlock language={language}>{source}</CodeBlock>
  const method = [
    'public void Submit()',
    '{',
    '    if (_lines.Count == 0)',
    '        throw new InvalidOperationException(',
    '            "An empty order cannot be submitted.");',
    '',
    '    Status = OrderStatus.Submitted;',
    '}',
  ].join('\n')
  const accepted = [
    'var order = new Order();',
    'order.AddLine(unitPrice: 350m, quantity: 1);',
    '',
    'order.Submit();',
    '',
    'Assert.That(order.Status, Is.EqualTo(OrderStatus.Submitted));',
  ].join('\n')
  return [
    {
      section: t('Find reglen', 'Find the rule'), time: '0–2 min.',
      title: t('Må en tom ordre blive indsendt?', 'Can an empty order be submitted?'),
      content: <><Steps rows={[
        [t('Almas billet', 'Alma’s ticket'), t('En billetlinje til 350 DKK. Den eksisterende C#-app skal kunne indsende ordren.', 'One ticket line at DKK 350. The existing C# app must be able to submit this order.')],
        [t('Den tomme kladde', 'The empty draft'), t('Ingen billetlinjer. Kaldet skal afvises, og status skal fortsat være Draft.', 'No ticket lines. The call must be rejected and status must remain Draft.')],
      ]} />{p('Begge forløb går gennem den samme offentlige metode.', 'Both paths go through the same public method.')}</>,
    },
    {
      section: t('Find reglen', 'Find the rule'), time: '2–5 min.',
      title: t('Find reglen i Order.Submit()', 'Find the rule in Order.Submit()'),
      content: <>{code(method)}{p('Læs metoden fra toppen: Først tjek af ordrelinjer, dernæst ændring af status. En privat setter holder reglen i Order.', 'Read from the top: first check the order lines, then change status. A private setter keeps the rule inside Order.')}</>,
    },
    {
      section: t('Føj NUnit til appen', 'Add NUnit to the app'), time: '5–8 min.',
      title: t('Testprojektet peger på appen', 'The test project references the app'),
      content: <>{p('Åbn solutionmappen med Shop.sln og det eksisterende Shop-projekt. Kør fra denne mappe med .NET 10 SDK.', 'Open the solution folder containing Shop.sln and the existing Shop project. Run these commands there with the .NET 10 SDK.')}{code(setupCommands, 'bash')}</>,
    },
    {
      section: t('Føj NUnit til appen', 'Add NUnit to the app'), time: '8–10 min.',
      title: t('Hvad kalder testen egentlig?', 'What exactly does the test call?'),
      content: <Steps rows={[
        ['Arrange', t('Opret en Order i hukommelsen. Dens liste over ordrelinjer er tom.', 'Create an Order in memory. Its list of order lines is empty.')],
        ['Act', t('Kald den offentlige Submit()-metode, som appen bruger.', 'Call the public Submit() method that the app uses.')],
        ['Assert', t('Fang undtagelsen og læs status. Tilsammen viser de, at afvisningen ikke indsendte ordren.', 'Capture the exception and read the status. Together they show the rejected order was never submitted.')],
      ]} />,
    },
    {
      section: t('Føj NUnit til appen', 'Add NUnit to the app'), time: '10–13 min.',
      title: t('Skriv den første test', 'Write the first test'),
      content: <>{code('[Test]\npublic void Submit_EmptyOrder_RejectsAndStaysDraft()\n{\n    var order = new Order();\n    Assert.Throws<InvalidOperationException>(\n        () => order.Submit());\n    Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));\n}')}{p('Testfilen bruger NUnit.Framework og Shop. NUnit kalder koden inde i lambdaen, mens den holder øje med undtagelsen.', 'The test file imports NUnit.Framework and Shop. NUnit invokes the lambda while watching for the exception.')}</>,
    },
    {
      section: t('Føj NUnit til appen', 'Add NUnit to the app'), time: '13–15 min.',
      title: t('Kør først kun den nye test', 'Run just the new test first'),
      content: <>{code('dotnet test Shop.sln --filter Name~Submit_EmptyOrder', 'bash')}{p('Læs testnavn og resultat i terminalen. Hvis ingen tests blev fundet, så kontrollér navn, filter og at testprojektet ligger i solutionen.', 'Read the test name and result in the terminal. If no tests were found, check the name, filter and whether the test project is in the solution.')}</>,
    },
    {
      section: t('Afvist og accepteret', 'Rejected and accepted'), time: '15–17 min.',
      title: t('Knyt hver assertion til metoden', 'Match each assertion to the method'),
      content: <div className="order-slide-pair">
        <div><h3>{t('Vagten i Order.Submit()', 'Guard in Order.Submit()')}</h3>{code('if (_lines.Count == 0)\n    throw new InvalidOperationException(\n        "An empty order cannot be submitted.");')}</div>
        <div><h3>NUnit</h3>{code('Assert.Throws<InvalidOperationException>(\n    () => order.Submit());\nAssert.That(order.Status,\n    Is.EqualTo(OrderStatus.Draft));')}</div>
      </div>,
    },
    {
      section: t('Afvist og accepteret', 'Rejected and accepted'), time: '17–20 min.',
      title: t('Hvilken fejl opdager testen?', 'Which defect does the test catch?'),
      content: <>{p('Fjern kontrollen for tomme ordrer i en lokal kopi. Ved genkørsel viser NUnit denne fejl fra testen af den tomme ordre.', 'Remove the empty-order guard in a local copy. On rerun NUnit reports this failure from the empty-order test.')}
        <pre className="order-slide-output" data-result="fail"><code>{'Failed Submit_EmptyOrder_RejectsAndStaysDraft\nExpected: <System.InvalidOperationException>\nBut was:  null'}</code></pre>
        {p('Uden kontrollen returnerer metoden normalt. Gendan kontrollen og gentag. Begge Submit-tests består igen.', 'Without the guard the method returns normally. Restore the guard and repeat. Both Submit tests pass again.')}</>,
    },
    {
      section: t('Afvist og accepteret', 'Rejected and accepted'), time: '20–22 min.',
      title: t('Én billetlinje kan indsendes', 'One ticket line can be submitted'),
      content: <>{code(accepted)}{p('Kun starttilstanden er ændret. Her forventer vi, at kaldet gennemføres og status bliver Submitted.', 'Only the initial state changed. Here we expect the call to complete and status to become Submitted.')}</>,
    },
    {
      section: t('Afvist og accepteret', 'Rejected and accepted'), time: '22–25 min.',
      title: t('Hvorfor er begge tests nødvendige?', 'Why do we need both tests?'),
      content: <><Steps rows={[
        [t('Accepterer altid', 'Always accepts'), t('Testen med én billet bliver grøn. Testen af den tomme ordre opdager, at afvisningen mangler.', 'The single-ticket test passes. The empty-order test detects the missing rejection.')],
        [t('Afviser altid', 'Always rejects'), t('Testen af den tomme ordre kan blive grøn. Testen med én billet afslører, at ingen kan gennemføre købet.', 'The empty-order test can pass. The single-ticket test reveals that nobody can complete a purchase.')],
      ]} />{code('dotnet test Shop.sln --filter Name~Submit_', 'bash')}</>,
    },
    {
      section: t('Overfør til eget projekt', 'Apply it to your project'), time: '25–27 min.',
      title: t('Sæt en anden regel under test', 'Test a different domain rule'),
      content: <>{p('I projektets separate rabateksempel koster to testvarer 100 kr. hver. En rabatpolitik kan udskiftes uden at ændre Order. Det samme mønster kan bruges til en studierabat.', 'In the project’s separate discount example, two test items each cost DKK 100. A discount policy can be exchanged without changing Order. The same pattern could support a student discount.')}{code('order.AddLine(unitPrice: 100m, quantity: 2);\n\nAssert.That(order.Total(new NoDiscount()), Is.EqualTo(200m));\nAssert.That(order.Total(new ClubDiscount()), Is.EqualTo(180m));')}</>,
    },
    {
      section: t('Overfør til eget projekt', 'Apply it to your project'), time: '27–29 min.',
      title: t('Hvor slutter denne unit test?', 'Where does this unit test stop?'),
      content: <Steps rows={[
        ['Order.Submit()', t('Vi ved, om en kladde må skifte til Submitted. Testen læser tilstanden direkte fra objektet.', 'We know whether a draft may move to Submitted. The test reads state directly from the object.')],
        ['EF Core', t('For at bevise, at ændringen blev gemt, skal en integrationstest genlæse ordren i en frisk kontekst.', 'To prove the change was saved, an integration test must reread the order in a fresh context.')],
        ['Blazor', t('Om gæsten kan finde kvitteringen, kræver en prøve med den faktiske brugerflade.', 'Whether a guest can find the receipt needs a trial with the actual interface.')],
      ]} />,
    },
    {
      section: t('Overfør til eget projekt', 'Apply it to your project'), time: '29–30 min.',
      title: t('Hvilken metode vil I begynde med?', 'Which method would you start with?'),
      content: <>{p('Vælg en offentlig metode, der før har givet problemer. Find én gyldig starttilstand og én, der skal afvises. Angiv resultatet, som resten af appen kan se.', 'Choose a public method that has caused trouble before. Find one valid starting state and one that should be rejected. State the outcome the rest of the app can observe.')}{code(rejectEmptyOrder)}</>,
    },
  ]
}
