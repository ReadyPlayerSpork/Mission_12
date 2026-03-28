using Microsoft.EntityFrameworkCore;
using mission_12_backend.Data;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    var originsValue = builder.Configuration["Cors:Origins"];
    var allowedOrigins = originsValue?.Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries) ?? Array.Empty<string>();
    if (allowedOrigins.Length > 0)
    {
        options.AddPolicy("Configured", policy =>
        {
            policy.WithOrigins(allowedOrigins).AllowAnyMethod().AllowAnyHeader();
        });
    }
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader();
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles);

builder.Services.AddOpenApi();

builder.Services.AddDbContext<BookstoreDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("BookstoreConnection")));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

var corsOrigins = builder.Configuration["Cors:Origins"];
app.UseCors(!string.IsNullOrWhiteSpace(corsOrigins) ? "Configured" : "AllowAll");

app.UseAuthorization();

app.MapControllers();

app.Run();
