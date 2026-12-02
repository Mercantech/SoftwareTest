using NUnit.Framework;
using Shop;

namespace Shop.Tests;

public class OrderTests
{
    [Test]
    public void Total_TwoItemsWithClubDiscount_Returns180()
    {
        // Arrange – Create an order with two items and select the club discount.
        var order = new Order();
        order.AddLine(unitPrice: 100m, quantity: 2);
        var discount = new ClubDiscount();

        // Act – Calculate the order total.
        var total = order.Total(discount);

        // Assert – Check that the total matches the expected amount.
        Assert.That(total, Is.EqualTo(180m));
    }

    [Test]
    public void Total_TwoItemsWithoutDiscount_Returns200()
    {
        // Arrange – Create an order with two items and select no discount.
        var order = new Order();
        order.AddLine(unitPrice: 100m, quantity: 2);
        var discount = new NoDiscount();

        // Act – Calculate the order total.
        var total = order.Total(discount);

        // Assert – Check that the total matches the expected amount.
        Assert.That(total, Is.EqualTo(200m));
    }

    [Test]
    public void Submit_EmptyOrder_RejectsAndStaysDraft()
    {
        // Arrange – Create an empty order.
        var order = new Order();

        // Act – Prepare the Submit call. Assert.Throws runs it below.
        TestDelegate submit = () => order.Submit();

        // Assert – Check that Submit throws an exception and verify the order status.
        Assert.Throws<InvalidOperationException>(submit);
        Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));
    }

    [Test]
    public void Submit_OrderWithOneLine_ChangesStatusToSubmitted()
    {
        // Arrange – Create an order with one order line.
        var order = new Order();
        order.AddLine(unitPrice: 350m, quantity: 1);

        // Act – Submit the order.
        order.Submit();

        // Assert – Check the order status after submission.
        Assert.That(order.Status, Is.EqualTo(OrderStatus.Submitted));
    }
}
