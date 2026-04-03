namespace InstagramAPI.Models;

public class Post
{
    public int Id { get; set; }
    public string ImagePath { get; set; } = "";
    public string Content { get; set; } = ""; 
    public int UserId { get; set; }

     
       // ربط البوست بالمستخدم
       // المستخدم صاحب هذا البوست
    public User? User { get; set; }
}