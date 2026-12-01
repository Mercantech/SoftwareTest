import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CodeBlock from '../../components/CodeBlock'
import brokenTotal from '../../examples/unit-order/Before/Total.cs.txt?raw'
import order from '../../examples/unit-order/Shop/Order.cs?raw'
import discountPolicies from '../../examples/unit-order/Shop/DiscountPolicies.cs?raw'
import orderStatus from '../../examples/unit-order/Shop/OrderStatus.cs?raw'
import orderTests from '../../examples/unit-order/Shop.Tests/OrderTests.cs?raw'

const setupCommands = `dotnet new nunit -n Shop.Tests -f net10.0
dotnet sln Shop.sln add Shop.Tests/Shop.Tests.csproj
dotnet add Shop.Tests/Shop.Tests.csproj reference Shop/Shop.csproj`

const firstTestCommand =
  'dotnet test Shop.Tests/Shop.Tests.csproj --filter "Name=Total_TwoItemsWithClubDiscount_Returns180"'

const sourceFiles = [
  { path: 'Shop/Order.cs', source: order },
  { path: 'Shop/DiscountPolicies.cs', source: discountPolicies },
  { path: 'Shop/OrderStatus.cs', source: orderStatus },
  { path: 'Shop.Tests/OrderTests.cs', source: orderTests },
]

function Commands({ children }: { children: string }) {
  const container = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(children)
      setMessage('Kopieret')
    } catch {
      const code = container.current?.querySelector('pre code')
      const selection = window.getSelection()
      if (code && selection) {
        const range = document.createRange()
        range.selectNodeContents(code)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      setMessage('Kopiér den markerede tekst med Ctrl+C eller ⌘C.')
    }
  }

  return (
    <div ref={container}>
      <CodeBlock language="bash">{children}</CodeBlock>
      <button type="button" className="btn btn--ghost" onClick={copy}>Kopiér kommandoer</button>{' '}
      <span role="status">{message}</span>
    </div>
  )
}

export default function UnitOrderLessonDa() {
  return (
    <>
      <h2 id="foerste-test">Fra eksisterende app til første test</h2>
      <p>
        En klubkunde lægger to varer til 100 kr. i kurven. Reglen giver 10 % rabat på hele
        ordren. Blazor viser 190 kr., selv om kunden skal betale 180 kr. Begynd dér, hvor
        appen træffer beslutningen om prisen. I vores app er det <code>Order.Total</code>.
      </p>
      <p>
        En unit test kalder den kode direkte og sammenligner resultatet med en forventning.
        For hver kørsel kan testen selv oprette en frisk ordre i hukommelsen. Det gør det muligt
        at undersøge fejlen uden at starte browser, webserver eller database.
      </p>
      <h3>Føj testprojektet til din solution</h3>
      <p>
        Åbn terminalen ved din solution. Eksemplet bruger .NET 10 SDK, <code>Shop.sln</code> og
        et eksisterende projekt i <code>Shop/Shop.csproj</code>. Brug filnavnene fra din egen
        løsning, også hvis du har en <code>.slnx</code>. Vælg samme target framework som appen.
        Læg testprojektet ved siden af app-projektet, så de har hver sin mappe.
      </p>
      <Commands>{setupCommands}</Commands>
      <p>
        Den første kommando opretter et NUnit-projekt. Den næste gør projektet synligt i din
        solution. Projektreferencen i sidste kommando lader <code>Shop.Tests</code> bygge og
        kalde koden i <code>Shop</code>. Referencen peger fra testen til appen.
      </p>
      <details>
        <summary>Prøv med undervisningseksemplet fra en tom mappe</summary>
        <p>
          Opret først en solution og et lille domæneprojekt med kommandoerne herunder. Kør så de
          tre kommandoer ovenfor, og gem de fire C#-filer under <a href="#ordre-kildekode">Kildekode</a>{' '}
          på de viste stier. Erstat NUnit-skabelonens <code>UnitTest1.cs</code> med
          <code> OrderTests.cs</code>, så den tomme skabelontest ikke kommer med.
        </p>
        <Commands>{`dotnet new sln -n Shop --format sln
dotnet new classlib -n Shop -f net10.0
dotnet sln Shop.sln add Shop/Shop.csproj`}</Commands>
      </details>
      <h3>Giv forventningen et navn</h3>
      <p>
        Opret filen <code>Shop.Tests/OrderTests.cs</code>. Åbn testfilen under{' '}
        <a href="#ordre-kildekode">Kildekode</a>, hvis du vil kopiere hele klassen med dens
        namespaces. Her er den første testmetode.
      </p>
      <CodeBlock language="csharp">{`[Test]
public void Total_TwoItemsWithClubDiscount_Returns180()
{
    var order = new Order();
    order.AddLine(unitPrice: 100m, quantity: 2);

    var total = order.Total(new ClubDiscount());

    Assert.That(total, Is.EqualTo(180m));
}`}</CodeBlock>
      <p>
        <strong>Arrange</strong> opretter ordren og lægger to enheder på én ordrelinje.
        <strong> Act</strong> beder ordren beregne prisen for en klubkunde. <strong>Assert</strong>{' '}
        sammenligner svaret med de 180 kr., der følger af forretningsreglen.
        Det er vigtigt at vælge to enheder. Ved kun én enhed ville denne fejl være usynlig.
      </p>
      <h3 id="roed-groen">Læs den røde test og ret beregningen</h3>
      <p>
        For at genskabe kundens fejl i det færdige eksempel kan du midlertidigt erstatte
        <code> Total</code>-metoden i <code>Shop/Order.cs</code> med den tidligere version her.
      </p>
      <CodeBlock language="csharp">{brokenTotal.replace(/^ {4}/gm, '').trimEnd()}</CodeBlock>
      <p>Kør kun klubkundens test, så du kan følge den samme forventning gennem rettelsen.</p>
      <Commands>{firstTestCommand}</Commands>
      <CodeBlock language="text">{`Expected: 180m
But was:  190m`}</CodeBlock>
      <p>
        NUnit fandt testen og nåede frem til sammenligningen. Den gamle beregning giver rabat
        på én enhed og lægger den anden til til fuld pris. Derfor får vi 90 + 100 = 190 kr.
        Ret <code>Total</code>, så rabatreglen modtager hele ordrebeløbet på 200 kr.
      </p>
      <CodeBlock language="csharp">{`public decimal Total(IDiscountPolicy policy)
{
    var subtotal = _lines.Sum(line => line.UnitPrice * line.Quantity);
    return policy.Apply(subtotal);
}`}</CodeBlock>
      <p>
        Kør samme kommando igen. Nu består testen med den oprindelige forventning på 180 kr.
        Behold testen, når du ændrer modellen. Den vil afsløre en regression, hvis fejlen
        vender tilbage.
      </p>

      <h2 id="rabatregler">Polymorfi med to rabatregler</h2>
      <p>
        En almindelig kunde betaler 200 kr. for den samme kurv. Skal <code>Order</code> kende
        alle kundetyper? Lad den kende én kontrakt, <code>IDiscountPolicy.Apply</code>. Ordren
        ejer varelinjerne og beregner subtotalen. Den valgte regel afgør, hvad kunden skal
        betale. Det er polymorfi i brug.
      </p>
      <CodeBlock language="csharp">{discountPolicies.trim()}</CodeBlock>
      <p>
        Test hver kundetype gennem det samme offentlige kald, <code>order.Total(policy)</code>.
        Brug de rigtige domæneobjekter. De er hurtige at oprette, og samspillet mellem dem er
        præcis den adfærd, der gav kunden en forkert pris.
      </p>
      <table>
        <thead><tr><th>Samme ordre</th><th>Rabatregel</th><th>Forventet slutpris</th></tr></thead>
        <tbody>
          <tr><td>2 × 100 kr.</td><td><code>new ClubDiscount()</code></td><td>180 kr.</td></tr>
          <tr><td>2 × 100 kr.</td><td><code>new NoDiscount()</code></td><td>200 kr.</td></tr>
        </tbody>
      </table>

      <h2 id="order-submit">Indkapsling med Order.Submit()</h2>
      <p>
        En tom kurv må ikke gennemføres. Hvis en Blazor-komponent eller en controller frit
        kunne sætte ordrens status, skulle begge kende og håndhæve reglen. I modellen har
        <code> Status</code> en privat setter, og <code>Submit()</code> styrer overgangen.
      </p>
      <table>
        <thead><tr><th>Udgangspunkt</th><th>Kald</th><th>Synligt resultat</th></tr></thead>
        <tbody>
          <tr><td>Tom kladde</td><td><code>Submit()</code></td><td><code>InvalidOperationException</code>. Status er stadig <code>Draft</code>.</td></tr>
          <tr><td>Kladde med én vare</td><td><code>Submit()</code></td><td>Status ændres til <code>Submitted</code>.</td></tr>
        </tbody>
      </table>
      <CodeBlock language="csharp">{`var order = new Order();

Assert.Throws<InvalidOperationException>(() => order.Submit());
Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));`}</CodeBlock>
      <p>
        Begge assertions hører til samme afvisning. En metode kan ændre status til
        <code> Submitted</code> og derefter kaste en exception. En test, som kun kontrollerer
        exceptionen, ville stadig være grøn. Testen for en gyldig ordre beskytter den anden
        side af reglen og fanger en metode, der afviser alle ordrer.
      </p>
      <p>
        Købsknappen i Blazor og lagringen med EF Core har deres egne fejlmuligheder.
        En integrationstest kan fx gennemføre en ordre via API’et og læse dens status tilbage
        fra PostgreSQL. <Link to="/test/integration">Se lektionen om integrationstest.</Link>
      </p>

      <h2 id="ordre-kildekode">Kildekode og testkørsel</h2>
      <p>
        Åbn en fil for at læse den, eller hent den med dens oprindelige filnavn.
        <code> Order.cs</code> indeholder den rettede beregning, og testfilen indeholder de fire
        tilfælde fra oplægget. Hele eksemplet ligger også samlet med solution og projektfiler.
        {' '}<a href="https://github.com/Mercantech/SoftwareTest/tree/main/web/src/examples/unit-order">Åbn hele NUnit-eksemplet på GitHub.</a>
      </p>
      {sourceFiles.map(({ path, source }) => (
        <details key={path}>
          <summary><code>{path}</code></summary>
          <CodeBlock language="csharp">{source.trimEnd()}</CodeBlock>
          <a download={path.split('/').pop()} href={`data:text/plain;charset=utf-8,${encodeURIComponent(source)}`}>
            Hent {path.split('/').pop()}
          </a>
        </details>
      ))}
      <p>Kør alle test fra mappen med solutionen. Med den rettede kode skal alle fire bestå.</p>
      <Commands>{'dotnet test Shop.sln'}</Commands>
      <h3>Hvis den første kørsel driller</h3>
      <ul>
        <li><strong>Projektet kan ikke findes.</strong> Kør <code>dotnet sln list</code> fra solutionens mappe, og sammenlign projektstierne med kommandoerne ovenfor.</li>
        <li><strong>Testen kan ikke finde Order.</strong> Kontrollér projektreferencen i testprojektet, at klassen er offentlig, og at filen importerer <code>Shop</code>.</li>
        <li><strong>Ingen tests matcher filteret.</strong> Kør <code>dotnet test Shop.sln --list-tests</code>. Kontrollér at metoden har <code>[Test]</code>, og at filteret bruger dens præcise navn.</li>
      </ul>
      <p>
        Når du overfører eksemplet til din egen app, så vælg en regel med et resultat, du kan
        forudsige, fx slutprisen på en faktura eller statussen på en annulleret booking. Brug
        de inddata, der ville afsløre den fejl, du vil beskytte dig imod.
        {' '}<a href="https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-csharp-with-nunit">
          Microsofts gennemgang af NUnit og .NET
        </a>.
      </p>
    </>
  )
}
