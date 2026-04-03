
namespace InstagramAPI.Models;

//المستخدم الواحد بقدر ينشر أكتر من بوست ويكتب أكتر من تعليق.
public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = "";
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
    public string ProfileImage { get; set; } = "";
    public string Bio { get; set; } = " BIO............";

    // المستخدم الواحد عنده أكثر من بوست
    public ICollection<Post> Posts { get; set; } = new List<Post>();

    // المستخدم الواحد عنده أكثر من تعليق
    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
}