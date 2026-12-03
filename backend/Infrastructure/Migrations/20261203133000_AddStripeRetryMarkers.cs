using System;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations;

[DbContext(typeof(StoreContext))]
[Migration("20261203133000_AddStripeRetryMarkers")]
public partial class AddStripeRetryMarkers : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Leave existing rows NULL: we cannot assume whether they already
        // started an old-key Stripe request when PaymentIntentId is missing.
        migrationBuilder.AddColumn<int>(
            name: "PaymentKeyVersion", table: "Orders",
            type: "int", nullable: true);

        migrationBuilder.AddColumn<DateTime>(
            name: "PaymentAttemptStartedAtUtc", table: "Orders",
            type: "datetime2", nullable: true);

        migrationBuilder.AddColumn<DateTime>(
            name: "FullRefundAttemptStartedAtUtc", table: "Orders",
            type: "datetime2", nullable: true);

        migrationBuilder.AddColumn<DateTime>(
            name: "RefundAttemptStartedAtUtc", table: "SellerOrders",
            type: "datetime2", nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "PaymentKeyVersion", table: "Orders");
        migrationBuilder.DropColumn(name: "PaymentAttemptStartedAtUtc", table: "Orders");
        migrationBuilder.DropColumn(name: "FullRefundAttemptStartedAtUtc", table: "Orders");
        migrationBuilder.DropColumn(name: "RefundAttemptStartedAtUtc", table: "SellerOrders");
    }
}
