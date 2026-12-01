using NUnit.Framework;
using Shop;

namespace Shop.Tests;

public class OrderTests
{
    [Test]
    public void Total_TwoItemsWithClubDiscount_Returns180()
    {
        var order = new Order();
        order.AddLine(unitPrice: 100m, quantity: 2);

        var total = order.Total(new ClubDiscount());

        Assert.That(total, Is.EqualTo(180m));
    }

    [Test]
    public void Total_TwoItemsWithoutDiscount_Returns200()
    {
        var order = new Order();
        order.AddLine(unitPrice: 100m, quantity: 2);

        var total = order.Total(new NoDiscount());

        Assert.That(total, Is.EqualTo(200m));
    }

    [Test]
    public void Submit_EmptyOrder_RejectsAndStaysDraft()
    {
        var order = new Order();

        Assert.Throws<InvalidOperationException>(() => order.Submit());
        Assert.That(order.Status, Is.EqualTo(OrderStatus.Draft));
    }

    [Test]
    public void Submit_OrderWithOneLine_ChangesStatusToSubmitted()
    {
        var order = new Order();
        order.AddLine(unitPrice: 100m, quantity: 1);

        order.Submit();

        Assert.That(order.Status, Is.EqualTo(OrderStatus.Submitted));
    }
}
