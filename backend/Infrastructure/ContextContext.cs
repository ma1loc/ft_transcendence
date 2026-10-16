using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Core.Entities;

namespace Infrastructure;

public class StoreContext(DbContextOptions<StoreContext> options) : DbContext(options)
{
    public  DbSet<Product> Products {get; set; }
}
