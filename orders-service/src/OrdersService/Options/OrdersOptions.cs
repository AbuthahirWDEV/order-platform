namespace OrdersService.Options;

public sealed class OrdersOptions
{
    public const string SectionName = "Orders";

    /// <summary>When true, the in-memory store starts with a few sample orders.</summary>
    public bool SeedSampleData { get; set; } = true;
}
