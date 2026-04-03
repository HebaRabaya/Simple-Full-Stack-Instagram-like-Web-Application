
//هو الوسيط بين الكود والداتابيس، بدل ما أكتب SQL، Entity Framework

using Microsoft.EntityFrameworkCore;
using InstagramAPI.Models;

namespace InstagramAPI.Data;

// هذا الكلاس هو اللي بحكي مع قاعدة البيانات
public class AppDbContext : DbContext
{
    // الكونستركتر بستقبل الإعدادات من Program.cs
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options) { }

     // جدول المستخدمين
    public DbSet<User> Users => Set<User>();

     // جدول البوستات
    public DbSet<Post> Posts => Set<Post>();

    // جدول التعليقات
    public DbSet<Comment> Comments => Set<Comment>();
}