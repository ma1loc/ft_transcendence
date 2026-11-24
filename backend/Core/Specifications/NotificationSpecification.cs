using Core.Entities;

namespace Core.Specifications;

public class NotificationSpecification : BaseSpecification<Notification>
{
    public NotificationSpecification(string userId, NotificationSpecParams p)
        : base(x => x.UserId == userId && (!p.UnreadOnly || !x.IsRead))
    {
        AddOrderByDescending(x => x.CreatedAt);
        ApplyPaging(
            p.PageSize * (p.PageIndex - 1),
            p.PageSize);
    }
}
