using API.DTOs;
using Core.Models;

namespace API.Extensions;

public static class ProductMappingExtensions
{
    public static ProductInput ToInput(this CreateProductDto request) => new(
        request.Name, request.Description, request.Price, request.Type, request.Brand, request.QuantityInStock,
        request.Images.Select(file => new ImageUpload(
            file.FileName, file.ContentType, file.Length, file.OpenReadStream)).ToList(),
        request is UpdateProductDto update ? update.RemoveImageIds : [],
        request is UpdateProductDto ordered ? ordered.ImageOrder : []);
}
