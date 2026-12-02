using System.Text.Json.Serialization;
using OrdersService.Endpoints;
using OrdersService.Options;
using OrdersService.Repositories;

var builder = WebApplication.CreateBuilder(args);

// Configuration comes from appsettings.json and can be overridden with environment
// variables, for example Orders__SeedSampleData=false (double underscore maps to ':').
builder.Services
    .AddOptions<OrdersOptions>()
    .Bind(builder.Configuration.GetSection(OrdersOptions.SectionName))
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services.AddSingleton<IOrderRepository, InMemoryOrderRepository>();

// Serialize enums as names ("Pending") rather than numbers, so the frontend gets readable values.
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
});

builder.Services.AddHealthChecks();
builder.Services.AddProblemDetails();

var app = builder.Build();

app.UseExceptionHandler();

app.MapHealthChecks("/healthz");
app.MapOrderEndpoints();

app.Run();

// Exposed so integration tests can host the application with WebApplicationFactory.
public partial class Program { }
