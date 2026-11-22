using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations;

public partial class AddStripeWebhookReceipts : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "StripeProcessedEvents",
            columns: table => new
            {
                Id = table.Column<string>(
                    type: "nvarchar(255)", maxLength: 255, nullable: false),
                ProcessedAtUtc = table.Column<DateTime>(
                    type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_StripeProcessedEvents", x => x.Id);
            });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "StripeProcessedEvents");
    }
}
