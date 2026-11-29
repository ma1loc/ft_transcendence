using Core.Entities;

namespace Core.Specifications;

public class ProductSpecification : BaseSpecification<Product>
{
    public ProductSpecification(ProductSpecParams p)
        : base(x =>
            (string.IsNullOrEmpty(p.Search) ||
                x.Name.ToLower().Contains(p.Search)) &&
            (!p.Brands.Any() || p.Brands.Contains(x.Brand)) &&
            (!p.Types.Any() || p.Types.Contains(x.Type)) &&
            (p.NumericIds.Count == 0 || p.NumericIds.Contains(x.Id)) &&
            (string.IsNullOrEmpty(p.OwnerId) || x.OwnerId == p.OwnerId) &&
            (x.Owner == null || !x.Owner.IsDeleted))
    {
        ApplyPaging(
            p.PageSize * (p.PageIndex - 1),
            p.PageSize);

        switch (p.Sort)
        {
            case "priceAsc":
                AddOrderBy(x => x.Price);
                break;

            case "priceDesc":
                AddOrderByDescending(x => x.Price);
                break;

            default:
                AddOrderBy(x => x.Name);
                break;
        }
    }
}
