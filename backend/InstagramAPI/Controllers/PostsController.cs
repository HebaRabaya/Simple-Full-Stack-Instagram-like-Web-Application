using Microsoft.AspNetCore.Mvc;
using InstagramAPI.Data;
using InstagramAPI.Models;
using System.IO;

namespace InstagramAPI.Controllers;

[ApiController]
[Route("api/posts")]

// Constructor (يشتغل أول ما يتم استدعاء الكنترولر)
public class PostsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;

    public PostsController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
    }

    // GET ALL POSTS 
    [HttpGet]
    public IActionResult GetPosts()
    {
        var posts = _context.Posts  // هات جدول البوستات من الداتابيس
            .Join(   // حتى اربط البوست مع صاحبه

                _context.Users,
                p => p.UserId,
                u => u.Id,
                (p, u) => new
                {   //  رجع البوست مع اسم المستخدم وصورته 

                    p.Id,
                    p.ImagePath,
                    p.Content, 
                    p.UserId,
                    Username = u.Username, 
                    UserProfileImage = u.ProfileImage
                }
            )
            .OrderByDescending(p => p.Id)  // يرتب البوستات من الأحدث للأقدم 
            .ToList();

        return Ok(posts);
    }

    [HttpPost]
public async Task<IActionResult> AddPost(
    [FromForm] IFormFile? image,     // اختياريه وممكن تكون (null)
    [FromForm] string? content,      
    [FromForm] int userId  ) // عشان يبين مين صاحب البوست 
{
    // تأكد إنو في مستخدم
    if (userId <= 0)
        return BadRequest("User ID required");

    // لازم يكون في صورة أو نص (مش الاثنين فاضيين)
    if ((image == null || image.Length == 0) && string.IsNullOrWhiteSpace(content))
        return BadRequest("There must be at least a picture or text.");

    // نتأكد اذا المستخدم موجود 

    var user = _context.Users.Find(userId);
    if (user == null)
        return BadRequest("User not found");

    string imagePath = "";

    // إذا المستخدم بعت صورة
    if (image != null && image.Length > 0)
    {
        //  بدمج المسارين حتى يعطيني المسار الكامل الصح 
        var imagesFolder = Path.Combine(_env.WebRootPath, "images");

        // إذا المجلد مش موجود بننشئه
        if (!Directory.Exists(imagesFolder))
            Directory.CreateDirectory(imagesFolder);

        //  بعطي رمز عشوائي للصورة ما بتكرر والقسم الثاني الامتداد 
        var fileName = Guid.NewGuid() + Path.GetExtension(image.FileName);

         // الباث لمكان حفظ الصورة 
        var filePath = Path.Combine(imagesFolder, fileName);

        // عشان يسكر الملف تلقائي بس يخلص 
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await image.CopyToAsync(stream);
        }

        imagePath = "/images/" + fileName;
    }

    // انشاء البوست 

    var post = new Post
    {
        ImagePath = imagePath,               
        Content = content ?? "",              
        UserId = userId
    };

    // حفظ البوست
    _context.Posts.Add(post);
    await _context.SaveChangesAsync();

    
    return Ok(new
    {
        success = true,
        message = "The post has been published",
        postId = post.Id,
        hasImage = !string.IsNullOrEmpty(imagePath),
        hasText = !string.IsNullOrEmpty(content),
        username = user.Username
    });
    
}

[HttpDelete("{id}")]
public async Task<IActionResult> DeletePost(int id)
{
    try
    {
        // نجيب البوست من الداتابيس
        var post = await _context.Posts.FindAsync(id);
        if (post == null)
            return NotFound(new { success = false, message = "Post not found" });

        // حذف الصورة إذا موجودة
        if (!string.IsNullOrWhiteSpace(post.ImagePath))
        {
            var imageFileName = post.ImagePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
            var fullPath = Path.Combine(_env.WebRootPath, imageFileName);

            if (System.IO.File.Exists(fullPath))
            {
                System.IO.File.Delete(fullPath);
            }
        }

        // حذف البوست من الداتابيس
        _context.Posts.Remove(post);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Post deleted successfully" });
    }
    catch (Exception ex)
    {
        // رجع رسالة واضحة بدل 500 generic
        return StatusCode(500, new { success = false, message = $"Error deleting post: {ex.Message}" });
    }
}


}