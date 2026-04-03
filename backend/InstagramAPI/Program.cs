
using InstagramAPI.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add controllers
builder.Services.AddControllers();

// Add database
// ربط  بقاعدة البيانات باستخدام Entity Framework
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
              // بجيب رابط قاعدة البيانات من appsettings.json
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());// GET, POST, PUT, DELETE
});

var app = builder.Build();

app.UseCors("AllowAll");
// السماح برفع وعرض الصور
app.UseStaticFiles();

app.MapControllers();

app.Run();