using Microsoft.AspNetCore.Mvc;
using InstagramAPI.Data;
using InstagramAPI.Models;
using Microsoft.EntityFrameworkCore;
using System.IO;

namespace InstagramAPI.Controllers;
//هذا الكنترولر مسؤول عن تسجيل المستخدمين، تسجيل الدخول، وتعديل البروفايل
[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;

    //// الكونستركتر: بنستقبل الداتابيس و......و

    public AuthController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;// للتعامل مع قاعدة البيانات
        _env = env;// للتعامل مع الملفات (صور)
    }

    // REGISTER
    [HttpPost("register")]
    public IActionResult Register([FromBody] User user)
    {
        // نتأكد إنو كل البيانات موجودة
        if (string.IsNullOrEmpty(user.Username) ||
            string.IsNullOrEmpty(user.Email) ||
            string.IsNullOrEmpty(user.Password))
        {
            return BadRequest("All fields are required");
        }
           
           //نتأكد انه الايميل مش مسجل من قبل 
        
        var emailExists = _context.Users.Any(u => u.Email == user.Email);
        if (emailExists)
            return BadRequest("Email already exists");

         //قيم افتراضية 
        user.ProfileImage = "";
        user.Bio = "BIO.........";
         
         //حتى نضيف المستخدم على الداتا بيس 
        _context.Users.Add(user);
        _context.SaveChanges();

        return Ok(new
        {
            user.Id,
            user.Username,
            user.Email,
            user.ProfileImage,
            user.Bio
        });
    }

    // LOGIN
    [HttpPost("login")] // POST /api/users/login

    public IActionResult Login([FromBody] LoginDto dto)//البيانات جاية من Body بصيغة JSON
    {

        //نبحث عن المستخدم بالايميل والباسوورد 

        var user = _context.Users.FirstOrDefault(u =>
            u.Email == dto.Email && u.Password == dto.Password);

        if (user == null)
            return Unauthorized("Invalid email or password");

        return Ok(new
        {
            user.Id,
            user.Username,
            user.Email,
            user.ProfileImage,
            user.Bio
        });
    }

    // UPDATE PROFILE 
    [HttpPut("profile/{id}")]
    public async Task<IActionResult> UpdateProfile(
        int id, // رقم المستخدم من الرابط
        [FromForm] IFormFile? image = null,
        [FromForm] string? username = null,
        [FromForm] string? bio = null)
    {
        try
        {
            // البحث عن المستخدم في قاعدة البيانات باستخدام الـ ID
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound("User not found");

            // إذا تم إرسال اسم مستخدم جديد نقوم بتعديله
            if (!string.IsNullOrEmpty(username))
            {
                user.Username = username;
            }

            // إذا تم إرسال بايو جديد نقوم بتعديله
            if (!string.IsNullOrEmpty(bio))
            {
                user.Bio = bio;
            }

            // Update profile image 
            if (image != null && image.Length > 0)
            {
                // مكان حفظ الصور
                var imagesFolder = Path.Combine(_env.WebRootPath, "profiles");
                if (!Directory.Exists(imagesFolder))
                    Directory.CreateDirectory(imagesFolder);

                  // اسم عشوائي للصورة
                var fileName = Guid.NewGuid() + Path.GetExtension(image.FileName);
                var filePath = Path.Combine(imagesFolder, fileName);
                 
                  // حفظ الصورة
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await image.CopyToAsync(stream);
                }
                

                  // حفظ مسار الصورة
                user.ProfileImage = "/profiles/" + fileName;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                user.Id,
                user.Username,
                user.Email,
                user.ProfileImage,
                user.Bio
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }
    }

    // GET USER POSTS (for profile page)
    [HttpGet("profile/{id}/posts")]
    public IActionResult GetUserPosts(int id)
    {
         // جلب جميع بوستات المستخدم من قاعدة البيانات
        var posts = _context.Posts
            .Where(p => p.UserId == id)  // فلترة البوستات حسب المستخدم
            .OrderByDescending(p => p.Id)  // ترتيب البوستات من الأحدث للأقدم
            .Select(p => new
            {
                p.Id,
                p.ImagePath,
                p.Content,
                p.UserId
            })
            .ToList();

        return Ok(posts);
    }
}

public class LoginDto
{
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
}