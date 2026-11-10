using Core.Entities;

namespace Core.Specifications;

public class ApiKeysByUserSpecification : BaseSpecification<ApiKey>
{
    public ApiKeysByUserSpecification(string userId)
        : base(k => k.UserId == userId)
    {
    }
}