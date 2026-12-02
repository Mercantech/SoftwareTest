using NUnit.Framework;
using Shop;

namespace Shop.Tests;

public class OrderTests
{
    [Test]
    public void Total_TwoItemsWithClubDiscount_Returns180()
    {
        // Arrange – opret en ordre med to varer og vælg klubrabat.
        var order = new Order();
        order.AddLine(unitPrice: 100m, quantity: 2);
        var discount = new ClubDiscount();

        // Act – beregn ordrens total.
        var total = order.Total(discount);

        // Assert – kontrollér den forventede total.
        Assert.That(total, Is.EqualTo(180m));
    }

    [Test]
    public void Total_TwoItemsWithoutDiscount_Returns200()
    {
        // Arrange – opret en ordre med to varer og vælg ingen rabat.
        var order = new Order();
        order.AddLine(unitPrice: 100m, quantity: 2);
        var discount = new NoDiscount();

        // Act – beregn ordrens total.
        var total = order.Total(discount);

        // Assert – kontrollér den forventede total.
        Assert.That(total, Is.EqualTo(200m));
    }

    [Test]
    public void Submit_EmptyOrder_RejectsAndStaysDraft()
    {
        // Arrange – opret en tom ordre.
        var order = new Order();

        // Act – gør kaldet til Submit klar. Assert.Throws kører det nedenfor.
        TestDelegate submit = () => order.Submit();

        // Assert – kontrollér, at Submit kaster en exception, og tjek ordrens status.
        Assert.Throws<InvalidOperationException>(submit);
        Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));
    }

    [Test]
    public void Submit_OrderWithOneLine_ChangesStatusToSubmitted()
    {
        // Arrange – opret en ordre med én ordrelinje.
        var order = new Order();
        order.AddLine(unitPrice: 350m, quantity: 1);

        // Act – indsend ordren.
        order.Submit();

        // Assert – kontrollér ordrens status efter indsendelse.
        Assert.That(order.Status, Is.EqualTo(OrderStatus.Submitted));
    }
}
