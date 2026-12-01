import type { Lang } from '../../i18n/LanguageContext'
import CodeBlock from '../../components/CodeBlock'
import type { LessonSlide } from '../../components/PresentMode'
import { failure, firstTest, runAllCommand } from './unitOrderExamples'
import './unitOrderSlides.css'

export function getUnitOrderSlides(lang: Lang): readonly LessonSlide[] {
  const english = lang === 'en'
  const text = (da: string, en: string) => english ? en : da

  return [
    {
      title: text('Hvor blev de sidste 10 kr. af?', 'Where did the last 10 kroner go?'),
      section: text('Fejlen i kurven', 'The shopping cart bug'),
      time: '0–2 min.',
      content: <>
        <p>{text(
          'En klubkunde lægger to bøger à 100 kr. i kurven. Medlemsrabatten er 10 % på hele ordren.',
          'A club member adds two books at DKK 100 each to the cart. Members get 10% off the entire order.',
        )}</p>
        <dl className="order-slide-values">
          <div><dt>{text('Kunden skal betale', 'Expected price')}</dt><dd>{text('180 kr.', 'DKK 180')}</dd></div>
          <div data-result="fail"><dt>{text('Webshoppen viser', 'Price shown at checkout')}</dt><dd>{text('190 kr.', 'DKK 190')}</dd></div>
        </dl>
        <p>{text(
          'Med én bog ser prisen rigtig ud. Hvilken test ville have fanget fejlen?',
          'The price looks right for a single book. Which test would have caught the bug?',
        )}</p>
      </>,
    },
    {
      title: text('Start dér, hvor prisen beregnes', 'Start where the price is calculated'),
      section: text('Fejlen i kurven', 'The shopping cart bug'),
      time: '2–3 min.',
      content: <>
        <ol className="order-slide-flow" aria-label={text('Ordrens vej gennem appen', 'The path of an order through the app')}>
          <li>Blazor</li><li>{text('Web-API', 'Web API')}</li><li className="order-slide-focus"><code>Order.Total()</code></li>
        </ol>
        <p>{text(
          'Testen opretter en ordre i hukommelsen og kalder den samme C#-metode som API’et. Prisen kan beregnes uden at starte browseren, webserveren eller PostgreSQL.',
          'The test creates an order in memory and calls the same C# method as the API. It can calculate the price without starting a browser, web server or PostgreSQL.',
        )}</p>
      </>,
    },
    {
      title: text('Føj NUnit til den eksisterende app', 'Add NUnit to the existing app'),
      section: text('Testprojektet', 'The test project'),
      time: '3–7 min.',
      content: <>
        <p>{english
          ? <>Open the folder containing <code>Shop.sln</code> and the <code>Shop</code> project. Run these commands from that folder with the .NET 10 SDK.</>
          : <>Åbn mappen med <code>Shop.sln</code> og app-projektet <code>Shop</code>. Kør fra den mappe med .NET 10 SDK.</>}</p>
        <CodeBlock language="bash">{`dotnet new nunit -n Shop.Tests
dotnet sln Shop.sln add Shop.Tests/Shop.Tests.csproj
dotnet add Shop.Tests reference Shop/Shop.csproj`}</CodeBlock>
        <p>{english
          ? <>The reference points from <strong>Shop.Tests</strong> to <strong>Shop</strong>. That lets the test call the calculation in the app.</>
          : <>Referencen går fra <strong>Shop.Tests</strong> til <strong>Shop</strong>. Testen kalder dermed appens egen beregning.</>}</p>
      </>,
    },
    {
      title: text('Én test, tre trin', 'One test, three steps'),
      section: text('Den første test', 'The first test'),
      time: '7–9 min.',
      content: <dl className="order-slide-steps">
        <div><dt>Arrange</dt><dd>{text('Læg to varer à 100 kr. på en ny ordre.', 'Add two items at DKK 100 each to a new order.')}</dd></div>
        <div><dt>Act</dt><dd>{text('Beregn ordrens total med klubrabatten.', 'Calculate the order total with the club discount.')}</dd></div>
        <div><dt>Assert</dt><dd>{text('Sammenlign med 180 kr. Beløbet kommer fra forretningsreglen.', 'Compare the result with DKK 180. The business rule gives us that expected value.')}</dd></div>
      </dl>,
    },
    {
      title: text('Giv fejlen en test', 'Write a test for the bug'),
      section: text('Den første test', 'The first test'),
      time: '9–12 min.',
      content: <>
        <CodeBlock language="csharp">{firstTest}</CodeBlock>
        <p>{text(
          'Navnet fortæller, hvilket køb der gik galt, når testen bliver rød.',
          'When the test fails, its name tells you which purchase went wrong.',
        )}</p>
      </>,
    },
    {
      title: text('Læs den røde test', 'Read the failing test'),
      section: text('Fejl og rettelse', 'Finding and fixing the bug'),
      time: '12–14 min.',
      content: <>
        <p>{english
          ? <>Run <code>{runAllCommand}</code>. NUnit reports the following failure.</>
          : <>Kør <code>{runAllCommand}</code>. Her er fejlbeskeden fra NUnit.</>}</p>
        <pre className="order-slide-output" data-result="fail"><code>{`Assert.That(total, Is.EqualTo(180m))\n${failure}`}</code></pre>
        <p>{text(
          '190 kr. svarer til 90 kr. for den første bog og fuld pris for den anden. Undersøg, hvor rabatten anvendes.',
          'DKK 190 is DKK 90 for the first book plus full price for the second. Look for where the discount is applied.',
        )}</p>
      </>,
    },
    {
      title: text('Giv rabat på hele kurven', 'Apply the discount to the whole cart'),
      section: text('Fejl og rettelse', 'Finding and fixing the bug'),
      time: '14–17 min.',
      content: <>
        <CodeBlock language="csharp">{`public decimal Total(IDiscountPolicy policy)
{
    var subtotal = _lines.Sum(line =>
        line.UnitPrice * line.Quantity);
    return policy.Apply(subtotal);
}`}</CodeBlock>
        <p>{text(
          'Summér først alle enheder. Giv derefter rabat én gang på de 200 kr.',
          'Add up all the items first. Then apply the discount once to the DKK 200 subtotal.',
        )}</p>
        <p className="order-slide-verdict"><code>Passed!</code>{' '}{text('Klubtesten består nu med den samme forventning på 180 kr.', 'The club discount test now passes with the same expected price of DKK 180.')}</p>
      </>,
    },
    {
      title: text('Samme ordre, to rabatregler', 'One order, two discount policies'),
      section: text('Polymorfi', 'Polymorphism'),
      time: '17–20 min.',
      content: <>
        <p>{english
          ? <><code>Order.Total</code> takes an <code>IDiscountPolicy</code>. Both policies implement the same contract and can be used on the same order.</>
          : <><code>Order.Total</code> tager en <code>IDiscountPolicy</code>. Begge regler har samme kontrakt og kan bruges på den samme ordre.</>}</p>
        <CodeBlock language="csharp">{`public interface IDiscountPolicy
{
    decimal Apply(decimal subtotal);
}`}</CodeBlock>
        <dl className="order-slide-values order-slide-values--compact">
          <div><dt><code>NoDiscount</code> {text('beholder subtotalen', 'keeps the subtotal')}</dt><dd>{text('200 kr.', 'DKK 200')}</dd></div>
          <div><dt><code>ClubDiscount</code> {text('ganger med 0,90', 'multiplies by 0.90')}</dt><dd>{text('180 kr.', 'DKK 180')}</dd></div>
        </dl>
      </>,
    },
    {
      title: text('Test prisen kunden får', 'Test the price the customer pays'),
      section: text('Polymorfi', 'Polymorphism'),
      time: '20–22 min.',
      content: <>
        <CodeBlock language="csharp">{`var order = new Order();
order.AddLine(unitPrice: 100m, quantity: 2);

Assert.That(order.Total(new NoDiscount()), Is.EqualTo(200m));
Assert.That(order.Total(new ClubDiscount()), Is.EqualTo(180m));`}</CodeBlock>
        <p>{text(
          'De to forventninger vises sammen her. I testprojektet har hver regel sin egen navngivne test. Begge bruger de rigtige domæneobjekter.',
          'These two assertions are shown together here. In the test project each policy has its own named test. Both use the real domain objects.',
        )}</p>
      </>,
    },
    {
      title: text('Lad ordren håndhæve reglen', 'Let the order enforce the rule'),
      section: text('Indkapsling med Order.Submit()', 'Encapsulation with Order.Submit()'),
      time: '22–24 min.',
      content: <>
        <CodeBlock language="csharp">{`public void Submit()
{
    if (_lines.Count == 0)
        throw new InvalidOperationException(
            "An empty order cannot be submitted.");

    Status = OrderStatus.Submitted;
}`}</CodeBlock>
        <p>{english
          ? <>The order starts as <code>Draft</code>. Its private setter means the API must call <code>Submit()</code> to submit it.</>
          : <>Ordren starter som <code>Draft</code>. En privat setter betyder, at API’et skal gå gennem <code>Submit()</code> for at indsende den.</>}</p>
      </>,
    },
    {
      title: text('En tom ordre forbliver en kladde', 'An empty order stays a draft'),
      section: text('Indkapsling med Order.Submit()', 'Encapsulation with Order.Submit()'),
      time: '24–26 min.',
      content: <>
        <CodeBlock language="csharp">{`var order = new Order();

Assert.Throws<InvalidOperationException>(
    () => order.Submit());
Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));`}</CodeBlock>
        <p>{text(
          'Den første forventning fanger afvisningen. Den anden ville fange en fejl, hvor ordren skifter status, før den kaster en exception.',
          'The first assertion checks that the order was rejected. The second catches a bug where the order changes status before throwing the exception.',
        )}</p>
      </>,
    },
    {
      title: text('En ordre med varer kan indsendes', 'An order with items can be submitted'),
      section: text('Indkapsling med Order.Submit()', 'Encapsulation with Order.Submit()'),
      time: '26–28 min.',
      content: <>
        <CodeBlock language="csharp">{`var order = new Order();
order.AddLine(unitPrice: 100m, quantity: 1);

order.Submit();

Assert.That(order.Status, Is.EqualTo(OrderStatus.Submitted));`}</CodeBlock>
        <p>{english
          ? <>If <code>Submit()</code> always rejects an order, the empty-order test still passes. This test catches that bug.</>
          : <>Hvis <code>Submit()</code> altid afviser, består testen af den tomme ordre stadig. Denne test afslører fejlen.</>}</p>
      </>,
    },
    {
      title: text('Hvilken regel vil I teste først?', 'Which rule will you test first?'),
      section: text('Tilbage i jeres egen app', 'Back in your own app'),
      time: '28–30 min.',
      content: <>
        <p>{text(
          'Find en fejl, I tidligere har rettet i en service. Skriv input og forventet resultat ned, opret testprojektet, og kald servicens offentlige metode.',
          'Pick a bug you have fixed in a service. Write down the input and expected result, create the test project and call the public method on the service.',
        )}</p>
        <dl className="order-slide-steps">
          <div><dt>Unit test</dt><dd>{text('Fik kunden den rigtige pris? Blev ordren indsendt efter reglerne?', 'Did the customer get the right price? Did the order follow the submission rules?')}</dd></div>
          <div><dt>{text('Integrationstest', 'Integration test')}</dt><dd>{text('Kan API’et gemme ordren med EF Core og læse den rigtige pris og status tilbage fra PostgreSQL?', 'Can the API save the order with EF Core and read the correct price and status back from PostgreSQL?')}</dd></div>
        </dl>
      </>,
    },
  ]
}
