using CrossDeviceForm.Api.Data;
using CrossDeviceForm.Api.Hubs;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var cs = builder.Configuration.GetConnectionString("Default");
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseMySql(cs, ServerVersion.AutoDetect(cs)));
    
builder.Services.AddSignalR();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(opt =>
{
    opt.AddDefaultPolicy(p => p
        .WithOrigins(
            "http://localhost:5173", 
            "http://localhost:5174", 
            "http://localhost:5175",
            "http://192.168.29.204:5173",
            "http://10.10.5.225:5173",
            "http://192.168.29.204:5174", 
            "http://192.168.29.204:5175") // Allow both localhost and network access
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials());
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors();
app.MapControllers();
app.MapHub<FormHub>("/hubs/form");

app.Run();
