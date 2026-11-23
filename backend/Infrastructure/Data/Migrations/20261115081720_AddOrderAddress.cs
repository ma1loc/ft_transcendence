using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderAddress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Orders_BuyerId",
                table: "Orders");

            migrationBuilder.AddColumn<Guid>(
                name: "CheckoutId",
                table: "Orders",
                type: "uniqueidentifier",
                nullable: true);

            // Assign unique NEWID() to any existing orders so the unique index will not violate constraints
            migrationBuilder.Sql("UPDATE [Orders] SET [CheckoutId] = NEWID() WHERE [CheckoutId] IS NULL;");

            migrationBuilder.AlterColumn<Guid>(
                name: "CheckoutId",
                table: "Orders",
                type: "uniqueidentifier",
                nullable: false,
                defaultValueSql: "NEWID()",
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.CreateTable(
                name: "OrderAddresses",
                columns: table => new
                {
                    OrderId = table.Column<int>(type: "int", nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Line1 = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Line2 = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    City = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    State = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    PostalCode = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Country = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OrderAddresses", x => x.OrderId);
                    table.ForeignKey(
                        name: "FK_OrderAddresses_Orders_OrderId",
                        column: x => x.OrderId,
                        principalTable: "Orders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            // Backfill OrderAddresses from legacy ShippingAddress string if any orders exist
            migrationBuilder.Sql("""
                INSERT INTO [OrderAddresses] ([OrderId], [FullName], [Line1], [Line2], [City], [State], [PostalCode], [Country])
                SELECT 
                    o.[Id],
                    COALESCE(NULLIF(LTRIM(RTRIM(CONCAT(u.[FirstName], N' ', u.[LastName]))), N''), N'Recipient'),
                    COALESCE(NULLIF(o.[ShippingAddress], N''), N'Legacy Address'),
                    NULL,
                    N'Unknown',
                    N'Unknown',
                    N'00000',
                    N'MA'
                FROM [Orders] AS o
                LEFT JOIN [AspNetUsers] AS u ON u.[Id] = o.[BuyerId]
                WHERE o.[Id] NOT IN (SELECT [OrderId] FROM [OrderAddresses]);
                """);

            migrationBuilder.DropColumn(
                name: "DeliveryMethodId",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingAddress",
                table: "Orders");

            migrationBuilder.CreateIndex(
                name: "IX_Orders_BuyerId_CheckoutId",
                table: "Orders",
                columns: new[] { "BuyerId", "CheckoutId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Orders_BuyerId_CheckoutId",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "CheckoutId",
                table: "Orders");

            migrationBuilder.AddColumn<int>(
                name: "DeliveryMethodId",
                table: "Orders",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress",
                table: "Orders",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql("""
                UPDATE o
                SET o.[ShippingAddress] = CONCAT(a.[Line1], N', ', a.[City], N', ', a.[Country])
                FROM [Orders] AS o
                INNER JOIN [OrderAddresses] AS a ON o.[Id] = a.[OrderId];
                """);

            migrationBuilder.DropTable(
                name: "OrderAddresses");

            migrationBuilder.CreateIndex(
                name: "IX_Orders_BuyerId",
                table: "Orders",
                column: "BuyerId");
        }
    }
}
