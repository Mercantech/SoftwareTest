namespace Shop;

public sealed class Order
{
    private readonly List<OrderLine> _lines = [];

    public OrderStatus Status { get; private set; } = OrderStatus.Draft;

    public void AddLine(decimal unitPrice, int quantity)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(unitPrice);
        ArgumentOutOfRangeException.ThrowIfLessThan(quantity, 1);
        _lines.Add(new OrderLine(unitPrice, quantity));
    }

    public decimal Total(IDiscountPolicy policy)
    {
        var subtotal = _lines.Sum(line => line.UnitPrice * line.Quantity);
        return policy.Apply(subtotal);
    }

    public void Submit()
    {
        if (_lines.Count == 0)
            throw new InvalidOperationException("An empty order cannot be submitted.");

        Status = OrderStatus.Submitted;
    }

    private sealed record OrderLine(decimal UnitPrice, int Quantity);
}
