import CodeBlock from '../../components/CodeBlock'
import type { LessonSlide } from '../../components/PresentMode'
import './unitOrderSlides.css'

export const unitOrderSlides: readonly LessonSlide[] = [
  {
    title: 'Hvor blev de sidste 10 kr. af?',
    section: 'Fejlen i kurven',
    time: '0–2 min.',
    content: <>
      <p>En klubkunde lægger to bøger à 100 kr. i kurven. Medlemsrabatten er 10 % på hele ordren.</p>
      <dl className="order-slide-values">
        <div><dt>Kunden skal betale</dt><dd>180 kr.</dd></div>
        <div data-result="fail"><dt>Webshoppen viser</dt><dd>190 kr.</dd></div>
      </dl>
      <p>Med én bog ser prisen rigtig ud. Hvilken test ville have fanget fejlen?</p>
    </>,
  },
  {
    title: 'Start dér, hvor prisen beregnes',
    section: 'Fejlen i kurven',
    time: '2–3 min.',
    content: <>
      <ol className="order-slide-flow" aria-label="Ordrens vej gennem appen">
        <li>Blazor</li><li>Web-API</li><li className="order-slide-focus"><code>Order.Total()</code></li>
      </ol>
      <p>Testen opretter en ordre i hukommelsen og kalder den samme C#-metode som API’et. Prisen kan beregnes uden at starte browseren, webserveren eller PostgreSQL.</p>
    </>,
  },
  {
    title: 'Føj NUnit til den eksisterende app',
    section: 'Testprojektet',
    time: '3–7 min.',
    content: <>
      <p>Åbn mappen med <code>Shop.sln</code> og app-projektet <code>Shop</code>. Kør fra den mappe med .NET 10 SDK.</p>
      <CodeBlock language="bash">{`dotnet new nunit -n Shop.Tests
dotnet sln Shop.sln add Shop.Tests/Shop.Tests.csproj
dotnet add Shop.Tests reference Shop/Shop.csproj`}</CodeBlock>
      <p>Referencen går fra <strong>Shop.Tests</strong> til <strong>Shop</strong>. Testen kalder dermed appens egen beregning.</p>
    </>,
  },
  {
    title: 'Én test, tre trin',
    section: 'Den første test',
    time: '7–9 min.',
    content: <dl className="order-slide-steps">
      <div><dt>Arrange</dt><dd>Læg to varer à 100 kr. på en ny ordre.</dd></div>
      <div><dt>Act</dt><dd>Beregn ordrens total med klubrabatten.</dd></div>
      <div><dt>Assert</dt><dd>Sammenlign med 180 kr. Beløbet kommer fra forretningsreglen.</dd></div>
    </dl>,
  },
  {
    title: 'Giv fejlen en test',
    section: 'Den første test',
    time: '9–12 min.',
    content: <>
      <CodeBlock language="csharp">{`[Test]
public void Total_TwoItemsWithClubDiscount_Returns180()
{
    var order = new Order();
    order.AddLine(unitPrice: 100m, quantity: 2);

    var total = order.Total(new ClubDiscount());

    Assert.That(total, Is.EqualTo(180m));
}`}</CodeBlock>
      <p>Navnet fortæller, hvilket køb der gik galt, når testen bliver rød.</p>
    </>,
  },
  {
    title: 'Læs den røde test',
    section: 'Fejl og rettelse',
    time: '12–14 min.',
    content: <>
      <p>Kør <code>dotnet test Shop.sln</code>. Her er fejlbeskeden fra NUnit.</p>
      <pre className="order-slide-output" data-result="fail"><code>{`Assert.That(total, Is.EqualTo(180m))
Expected: 180m
But was:  190m`}</code></pre>
      <p>190 kr. svarer til 90 kr. for den første bog og fuld pris for den anden. Undersøg, hvor rabatten anvendes.</p>
    </>,
  },
  {
    title: 'Giv rabat på hele kurven',
    section: 'Fejl og rettelse',
    time: '14–17 min.',
    content: <>
      <CodeBlock language="csharp">{`public decimal Total(IDiscountPolicy policy)
{
    var subtotal = _lines.Sum(line =>
        line.UnitPrice * line.Quantity);
    return policy.Apply(subtotal);
}`}</CodeBlock>
      <p>Summér først alle enheder. Giv derefter rabat én gang på de 200 kr.</p>
      <p className="order-slide-verdict"><code>Passed!</code> Klubtesten består nu med den samme forventning på 180 kr.</p>
    </>,
  },
  {
    title: 'Samme ordre, to rabatregler',
    section: 'Polymorfi',
    time: '17–20 min.',
    content: <>
      <p><code>Order.Total</code> tager en <code>IDiscountPolicy</code>. Begge regler har samme kontrakt og kan bruges på den samme ordre.</p>
      <CodeBlock language="csharp">{`public interface IDiscountPolicy
{
    decimal Apply(decimal subtotal);
}`}</CodeBlock>
      <dl className="order-slide-values order-slide-values--compact">
        <div><dt><code>NoDiscount</code> beholder subtotalen</dt><dd>200 kr.</dd></div>
        <div><dt><code>ClubDiscount</code> ganger med 0,90</dt><dd>180 kr.</dd></div>
      </dl>
    </>,
  },
  {
    title: 'Test prisen kunden får',
    section: 'Polymorfi',
    time: '20–22 min.',
    content: <>
      <CodeBlock language="csharp">{`var order = new Order();
order.AddLine(unitPrice: 100m, quantity: 2);

Assert.That(order.Total(new NoDiscount()), Is.EqualTo(200m));
Assert.That(order.Total(new ClubDiscount()), Is.EqualTo(180m));`}</CodeBlock>
      <p>De to forventninger vises sammen her. I testprojektet har hver regel sin egen navngivne test. Begge bruger de rigtige domæneobjekter.</p>
    </>,
  },
  {
    title: 'Lad ordren håndhæve reglen',
    section: 'Indkapsling med Order.Submit()',
    time: '22–24 min.',
    content: <>
      <CodeBlock language="csharp">{`public void Submit()
{
    if (_lines.Count == 0)
        throw new InvalidOperationException(
            "En tom ordre kan ikke indsendes.");

    Status = OrderStatus.Submitted;
}`}</CodeBlock>
      <p>Ordren starter som <code>Draft</code>. En privat setter betyder, at API’et skal gå gennem <code>Submit()</code> for at indsende den.</p>
    </>,
  },
  {
    title: 'En tom ordre forbliver en kladde',
    section: 'Indkapsling med Order.Submit()',
    time: '24–26 min.',
    content: <>
      <CodeBlock language="csharp">{`var order = new Order();

Assert.Throws<InvalidOperationException>(
    () => order.Submit());
Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));`}</CodeBlock>
      <p>Den første forventning fanger afvisningen. Den anden ville fange en fejl, hvor ordren skifter status, før den kaster en exception.</p>
    </>,
  },
  {
    title: 'En ordre med varer kan indsendes',
    section: 'Indkapsling med Order.Submit()',
    time: '26–28 min.',
    content: <>
      <CodeBlock language="csharp">{`var order = new Order();
order.AddLine(unitPrice: 100m, quantity: 1);

order.Submit();

Assert.That(order.Status, Is.EqualTo(OrderStatus.Submitted));`}</CodeBlock>
      <p>Hvis <code>Submit()</code> altid afviser, består testen af den tomme ordre stadig. Denne test afslører fejlen.</p>
    </>,
  },
  {
    title: 'Hvilken regel vil I teste først?',
    section: 'Tilbage i jeres egen app',
    time: '28–30 min.',
    content: <>
      <p>Find en fejl, I tidligere har rettet i en service. Skriv input og forventet resultat ned, opret testprojektet, og kald servicens offentlige metode.</p>
      <dl className="order-slide-steps">
        <div><dt>Unit test</dt><dd>Fik kunden den rigtige pris? Blev ordren indsendt efter reglerne?</dd></div>
        <div><dt>Integrationstest</dt><dd>Kan API’et gemme ordren med EF Core og læse den rigtige pris og status tilbage fra PostgreSQL?</dd></div>
      </dl>
    </>,
  },
]
