import brokenTotal from '../../examples/unit-order/Before/Total.cs.txt?raw'
import order from '../../examples/unit-order/Shop/Order.cs?raw'
import discountPolicies from '../../examples/unit-order/Shop/DiscountPolicies.cs?raw'
import orderStatus from '../../examples/unit-order/Shop/OrderStatus.cs?raw'
import orderTests from '../../examples/unit-order/Shop.Tests/OrderTests.cs?raw'

export const setupCommands = `dotnet new nunit -n Shop.Tests -f net10.0
dotnet sln Shop.sln add Shop.Tests/Shop.Tests.csproj
dotnet add Shop.Tests/Shop.Tests.csproj reference Shop/Shop.csproj`

export const firstTestCommand =
  'dotnet test Shop.Tests/Shop.Tests.csproj --filter "Name=Total_TwoItemsWithClubDiscount_Returns180"'

export const sourceFiles = [
  { path: 'Shop/Order.cs', source: order },
  { path: 'Shop/DiscountPolicies.cs', source: discountPolicies },
  { path: 'Shop/OrderStatus.cs', source: orderStatus },
  { path: 'Shop.Tests/OrderTests.cs', source: orderTests },
]

export const firstProjectCommands = `dotnet new sln -n Shop --format sln
dotnet new classlib -n Shop -f net10.0
dotnet sln Shop.sln add Shop/Shop.csproj`

export const runAllCommand = 'dotnet test Shop.sln'

export const firstTest = `[Test]
public void Total_TwoItemsWithClubDiscount_Returns180()
{
    var order = new Order();
    order.AddLine(unitPrice: 100m, quantity: 2);

    var total = order.Total(new ClubDiscount());

    Assert.That(total, Is.EqualTo(180m));
}`

export const failure = `Expected: 180m
But was:  190m`

export const correctedTotal = `public decimal Total(IDiscountPolicy policy)
{
    var subtotal = _lines.Sum(line => line.UnitPrice * line.Quantity);
    return policy.Apply(subtotal);
}`

export const rejectEmptyOrder = `var order = new Order();

Assert.Throws<InvalidOperationException>(() => order.Submit());
Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));`

export const originalTotal = brokenTotal.replace(/^ {4}/gm, '').trimEnd()
export const policyDefinitions = discountPolicies.trimEnd()

export const zeroQuantityTest = `[Test]
public void AddLine_ZeroQuantity_ThrowsArgumentOutOfRangeException()
{
    var order = new Order();

    Assert.Throws<ArgumentOutOfRangeException>(
        () => order.AddLine(unitPrice: 100m, quantity: 0));
}`

export const constraintExamples = `Assert.That(order.Total(new ClubDiscount()), Is.EqualTo(180m));
Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));`

export const partnerExerciseCommands = `dotnet new nunit -n Shop.Tests
cd Shop.Tests
dotnet add package Moq
dotnet add reference ../Shop/Shop.csproj
dotnet test`
