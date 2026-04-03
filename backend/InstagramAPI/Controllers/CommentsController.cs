using Microsoft.AspNetCore.Mvc;
using InstagramAPI.Data;
using InstagramAPI.Models;

namespace InstagramAPI.Controllers;

[ApiController]
[Route("api/comments")]
public class CommentsController : ControllerBase
{
    private readonly AppDbContext _context;

    public CommentsController(AppDbContext context)
    {
        _context = context;
    }

     // اضافه كومنت 
    [HttpPost]
    public IActionResult AddComment([FromBody] Comment comment)
    {
        if (string.IsNullOrEmpty(comment.Text))
            return BadRequest("Write a comment first");
          
          //  حتى نعرف التعليق لأي بوست 
        if (comment.PostId <= 0)
            return BadRequest("Post ID required");

          //حتى نعرف مين كتب الكومنت 
        if (comment.UserId <= 0)
            return BadRequest("User ID required");

        _context.Comments.Add(comment);
        _context.SaveChanges();

        return Ok(new
        {
            success = true,
            message = "Comment added",
            commentId = comment.Id
        });
    }

    [HttpGet("{postId}")]
    public IActionResult GetComments(int postId)
    {
        var comments = _context.Comments
            .Where(c => c.PostId == postId) //جيب كل الكومنت لهاد البوست 
            .Join(  //نربط الكومنت مع المستخدم 
                _context.Users,
                c => c.UserId,
                u => u.Id,
                (c, u) => new
                {
                    c.Id,
                    c.Text,
                    c.PostId,
                    c.UserId,
                    Username = u.Username
                }
            )
            .ToList();

        return Ok(comments);
    }


    //تعديل التعليق 
    [HttpPut("{id}")]
    public IActionResult UpdateComment(int id, [FromBody] UpdateCommentDto dto)
    {
        // أول اشي مندور عليه حتى نتأكد انه موجود 
        var comment = _context.Comments.Find(id);

        if (comment == null)
           return NotFound("Comment not found");
        
        // بس صاحب التعليق بقدر يعدل 
        if (comment.UserId != dto.UserId)
            return Unauthorized("You can't edit other's comment");

        if (string.IsNullOrEmpty(dto.NewText))
            return BadRequest("Write new text");

        comment.Text = dto.NewText;
        _context.SaveChanges();

        return Ok("Comment updated");
    }

     // حذف الكومنت 
    [HttpDelete("{id}")]
    public IActionResult DeleteComment(int id, [FromQuery] int userId) //بيجي من الرابط 
    {
        var comment = _context.Comments.Find(id);
        if (comment == null) 
           return NotFound("Comment not found");

        if (comment.UserId != userId)
            return Unauthorized("You can't delete other's comment");

        _context.Comments.Remove(comment);
        _context.SaveChanges();

        return Ok("Comment deleted");
    }
}

public class UpdateCommentDto
{
    public string NewText { get; set; } = "";
    public int UserId { get; set; }
}
