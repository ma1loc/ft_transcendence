namespace API.DTOs;
using Core.Enums;
public class NotificationDto
{
    public int Id { get; set; }
    public string Type { get; set; } = "";
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? ReferenceId { get; set; }
    public string? ReferenceName { get; set; }
}