using Core.Entities;
using Infrastructure.Config;
using Microsoft.EntityFrameworkCore;
using System;

namespace Infrastructure.Data;


public class StoreContext(DbContextOptions<StoreContext> options) : DbContext(options)
{
    public DbSet<Product> Products { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply all configurations from the assembly
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ProductConfiguration).Assembly); // this a realy good trick to apply all configurations from the assembly, so you don't have to manually add each one. It will automatically find and apply all classes that implement IEntityTypeConfiguration<T> in the same assembly as ProductConfiguration.

    }
}

