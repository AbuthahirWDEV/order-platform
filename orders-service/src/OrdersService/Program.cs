using System.Text.Json.Serialization;
using Npgsql;
using OrdersService.Endpoints;
using OrdersService.Options;
using OrdersService.Repositories;
using OrdersService.Services;

var builder = WebApplication.CreateBuilder(args);

// Configuration comes from appsettings.json and can be overridden with environment
// variables, for example Orders__SeedSampleData=false (double underscore maps to ':').
builder.Services
    .AddOptions<OrdersOptions>()
    .Bind(builder.Configuration.GetSection(OrdersOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();

// Database connection from DB_* variables (the same names the Python service uses).
var connectionString = new NpgsqlConnectionStringBuilder
{
    Host = Env("DB_HOST", "localhost"),
    Port = int.Parse(Env("DB_PORT", "5432")),
    Database = Env("DB_NAME", "orders"),
    Username = Env("DB_USER", "orders_app"),
    Password = Environment.GetEnvironmentVariable("DB_PASSWORD") ?? string.Empty,
}.ConnectionString;

builder.Services.AddSingleton(_ => NpgsqlDataSource.Create(connectionString));
builder.Services.AddSingleton<IOrderRepository, PostgresOrderRepository>();

// Base address of the notifications service. In Docker this is the compose service name.
builder.Services.AddHttpClient<INotificationClient, NotificationClient>(client =>
{
    client.BaseAddress = new Uri(builder.Configuration["Notifications:BaseUrl"] ?? "http://localhost:8003");
    client.Timeout = TimeSpan.FromSeconds(5);
});

// Serialize enums as names ("Pending") rather than numbers, so the frontend gets readable values.
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
});

builder.Services.AddHealthChecks();
builder.Services.AddProblemDetails();

var app = builder.Build();

// Create the table and sample rows before the first request is served.
await app.Services.GetRequiredService<IOrderRepository>().InitializeAsync();

app.UseExceptionHandler();

app.MapHealthChecks("/healthz");
app.MapOrderEndpoints();

app.Run();

static string Env(string name, string fallback) =>
    Environment.GetEnvironmentVariable(name) is { Length: > 0 } value ? value : fallback;

// Exposed so integration tests can host the application with WebApplicationFactory.
public partial class Program { }
