namespace API.DTOs;

public class UpdateProductDto : CreateProductDto
{
    public List<int> RemoveImageIds { get; set; } = [];
    public List<int> ImageOrder { get; set; } = [];
}
