using System;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations;

[DbContext(typeof(StoreContext))]
[Migration("20261126193000_AddSellerSaleTimestamps")]
public partial class AddSellerSaleTimestamps : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(
            name: "ShippedAt",
            table: "SellerOrders",
            type: "datetime2",
            nullable: true);
        migrationBuilder.AddColumn<DateTime>(
            name: "DeliveredAt",
            table: "SellerOrders",
            type: "datetime2",
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "ShippedAt", table: "SellerOrders");
        migrationBuilder.DropColumn(name: "DeliveredAt", table: "SellerOrders");
    }
}
