import { Link } from 'react-router-dom'
import CodeBlock from '../../components/CodeBlock'
import { Commands, OrderSourceFiles } from './UnitOrderControls'
import {
  correctedTotal, failure, firstProjectCommands, firstTest, firstTestCommand, originalTotal,
  policyDefinitions, rejectEmptyOrder, runAllCommand, setupCommands,
} from './unitOrderExamples'

export default function UnitOrderLessonEn() {
  return (
    <>
      <h2 id="foerste-test">From an existing app to its first test</h2>
      <p>
        A club member adds two items to their basket at DKK 100 each. Their membership gives
        them 10% off the whole order. Blazor displays DKK 190, but the customer should pay
        DKK 180. Start where the app decides the price. In this app, that is <code>Order.Total</code>.
      </p>
      <p>
        A unit test calls that code directly and compares the result with an expectation.
        Each run can create a fresh order in memory. You can investigate the bug without
        starting a browser, a web server or a database.
      </p>
      <h3>Add a test project to your solution</h3>
      <p>
        Open a terminal in the folder containing your solution. This example uses the .NET 10 SDK,
        <code> Shop.sln</code> and an existing project at <code>Shop/Shop.csproj</code>. Use the
        filenames from your own solution, including the <code>.slnx</code> extension if applicable.
        Choose the same target framework as your app. Put the test project alongside the app
        project, with a separate folder for each.
      </p>
      <Commands>{setupCommands}</Commands>
      <p>
        The first command creates an NUnit project. The next adds it to the solution.
        The project reference in the last command lets <code>Shop.Tests</code> build and call the
        code in <code>Shop</code>. The reference points from the tests to the app.
      </p>
      <details>
        <summary>Try the example from an empty folder</summary>
        <p>
          First create a solution and a small domain project with the commands below. Then run the
          three commands above and save the four C# files from <a href="#ordre-kildekode">Source code</a>{' '}
          at the paths shown. Replace the NUnit template’s <code>UnitTest1.cs</code> with{' '}
          <code>OrderTests.cs</code> to leave out the empty template test.
        </p>
        <Commands>{firstProjectCommands}</Commands>
      </details>
      <h3>Give the expectation a name</h3>
      <p>
        Create <code>Shop.Tests/OrderTests.cs</code>. To copy the entire class, including its
        namespace and imports, open the test file under <a href="#ordre-kildekode">Source code</a>.
        Here is the first test method.
      </p>
      <CodeBlock language="csharp">{firstTest}</CodeBlock>
      <p>
        <strong>Arrange</strong> creates an order with two units on one order line.{' '}
        <strong>Act</strong> asks the order for the club member’s price. <strong>Assert</strong>{' '}
        compares the answer with the DKK 180 required by the business rule. The quantity matters.
        With just one unit, the bug would go unnoticed.
      </p>
      <h3 id="roed-groen">Read the failing test and fix the calculation</h3>
      <p>
        To reproduce the customer’s bug in the completed example, temporarily replace the{' '}
        <code>Total</code> method in <code>Shop/Order.cs</code> with this earlier version.
      </p>
      <CodeBlock language="csharp">{originalTotal}</CodeBlock>
      <p>Run just the club discount test so you can follow the same expectation through the fix.</p>
      <Commands>{firstTestCommand}</Commands>
      <CodeBlock language="text">{failure}</CodeBlock>
      <p>
        NUnit found the test and reached the assertion. The old calculation discounts the first
        unit and charges full price for the second. That gives DKK 90 + 100 = 190. Fix{' '}
        <code>Total</code> so the discount policy receives the full order subtotal of DKK 200.
      </p>
      <CodeBlock language="csharp">{correctedTotal}</CodeBlock>
      <p>
        Run the same command again. The test now passes with its original expectation of DKK 180.
        Keep the test when you change the model. It will catch a regression if the bug returns.
      </p>

      <h2 id="rabatregler">Polymorphism with two discount policies</h2>
      <p>
        A regular customer pays DKK 200 for the same basket. Does <code>Order</code> need to know
        about every customer type? Give it one contract, <code>IDiscountPolicy.Apply</code>. The
        order owns the lines and calculates the subtotal. The selected policy decides how much the
        customer pays. That is polymorphism in this example.
      </p>
      <CodeBlock language="csharp">{policyDefinitions}</CodeBlock>
      <p>
        Test each customer type through the same public call, <code>order.Total(policy)</code>.
        Use the real domain objects. They are quick to create, and their interaction produced the
        wrong price in the first place.
      </p>
      <table>
        <thead><tr><th>Same order</th><th>Discount policy</th><th>Expected total</th></tr></thead>
        <tbody>
          <tr><td>2 × DKK 100</td><td><code>new ClubDiscount()</code></td><td>DKK 180</td></tr>
          <tr><td>2 × DKK 100</td><td><code>new NoDiscount()</code></td><td>DKK 200</td></tr>
        </tbody>
      </table>

      <h2 id="order-submit">Encapsulation with Order.Submit()</h2>
      <p>
        A customer cannot submit an empty basket. If a Blazor component or an API controller could
        set the order status freely, each would need to enforce that rule. In the model,{' '}
        <code>Status</code> has a private setter and <code>Submit()</code> controls the transition.
      </p>
      <table>
        <thead><tr><th>Starting state</th><th>Call</th><th>Observable result</th></tr></thead>
        <tbody>
          <tr><td>Empty draft</td><td><code>Submit()</code></td><td><code>InvalidOperationException</code>. The status remains <code>Draft</code>.</td></tr>
          <tr><td>Draft with one item</td><td><code>Submit()</code></td><td>The status changes to <code>Submitted</code>.</td></tr>
        </tbody>
      </table>
      <CodeBlock language="csharp">{rejectEmptyOrder}</CodeBlock>
      <p>
        Both assertions describe the same rejection. A method could change the status to{' '}
        <code>Submitted</code> and then throw an exception. Checking only the exception would
        let that bug pass. The valid-order test covers the other side of the rule and catches a
        method that rejects every order.
      </p>
      <p>
        The checkout button in Blazor and persistence through EF Core have their own failure
        modes. An integration test could submit an order through the API and read its status
        back from PostgreSQL. <Link to="/test/integration">See the lesson on integration testing.</Link>
      </p>

      <h2 id="ordre-kildekode">Source code and test run</h2>
      <p>
        Open a file to read it, or download it with its original filename. <code>Order.cs</code>{' '}
        contains the corrected calculation. The test file contains all four cases from the
        presentation. The complete example also includes the solution and project files.
        {' '}<a href="https://github.com/Mercantech/SoftwareTest/tree/main/web/src/examples/unit-order">Open the complete NUnit example on GitHub.</a>
      </p>
      <OrderSourceFiles />
      <p>Run all the tests from the solution folder. With the corrected code, all four should pass.</p>
      <Commands>{runAllCommand}</Commands>
      <h3>Troubleshooting the first run</h3>
      <ul>
        <li><strong>The project cannot be found.</strong> Run <code>dotnet sln list</code> from the solution folder and compare the project paths with the commands above.</li>
        <li><strong>The test cannot find Order.</strong> Check the reference in the test project, that the class is public and that the file imports <code>Shop</code>.</li>
        <li><strong>No tests match the filter.</strong> Run <code>dotnet test Shop.sln --list-tests</code>. Check that the method has a <code>[Test]</code> attribute and that the filter uses its exact name.</li>
      </ul>
      <p>
        In your own app, choose a rule whose result you can predict, such as the final price on
        an invoice or the status of a cancelled booking. Choose inputs that would reveal the
        bug you want to catch.
        {' '}<a href="https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-csharp-with-nunit">
          Microsoft’s guide to NUnit and .NET
        </a>.
      </p>
    </>
  )
}
