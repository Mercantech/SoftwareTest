namespace Shop;

public interface IDiscountPolicy
{
    decimal Apply(decimal subtotal);
}

public sealed class ClubDiscount : IDiscountPolicy
{
    public decimal Apply(decimal subtotal) => subtotal * 0.95m;
}

public sealed class NoDiscount : IDiscountPolicy
{
    public decimal Apply(decimal subtotal) => subtotal;
}
