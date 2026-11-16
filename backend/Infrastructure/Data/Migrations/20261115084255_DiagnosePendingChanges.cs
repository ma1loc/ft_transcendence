using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class DiagnosePendingChanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress_City",
                table: "Orders",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress_Country",
                table: "Orders",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress_FullName",
                table: "Orders",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress_Line1",
                table: "Orders",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress_Line2",
                table: "Orders",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress_PostalCode",
                table: "Orders",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ShippingAddress_State",
                table: "Orders",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            // Copy address data from OrderAddresses before dropping the table
            migrationBuilder.Sql("""
                UPDATE o
                SET 
                    o.[ShippingAddress_FullName] = COALESCE(NULLIF(a.[FullName], N''), N'Recipient'),
                    o.[ShippingAddress_Line1] = COALESCE(NULLIF(a.[Line1], N''), N'Address Line 1'),
                    o.[ShippingAddress_Line2] = a.[Line2],
                    o.[ShippingAddress_City] = COALESCE(NULLIF(a.[City], N''), N'City'),
                    o.[ShippingAddress_State] = COALESCE(NULLIF(a.[State], N''), N'State'),
                    o.[ShippingAddress_PostalCode] = COALESCE(NULLIF(a.[PostalCode], N''), N'00000'),
                    o.[ShippingAddress_Country] = COALESCE(NULLIF(a.[Country], N''), N'MA')
                FROM [Orders] AS o
                INNER JOIN [OrderAddresses] AS a ON o.[Id] = a.[OrderId];
                """);

            migrationBuilder.DropTable(
                name: "OrderAddresses");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "OrderAddresses",
                columns: table => new
                {
                    OrderId = table.Column<int>(type: "int", nullable: false),
                    City = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Country = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Line1 = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Line2 = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    PostalCode = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    State = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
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

            // Preserve owned shipping address columns into OrderAddresses before dropping them
            migrationBuilder.Sql("""
                INSERT INTO [OrderAddresses] ([OrderId], [FullName], [Line1], [Line2], [City], [State], [PostalCode], [Country])
                SELECT 
                    [Id],
                    COALESCE(NULLIF([ShippingAddress_FullName], N''), N'Recipient'),
                    COALESCE(NULLIF([ShippingAddress_Line1], N''), N'Address Line 1'),
                    [ShippingAddress_Line2],
                    COALESCE(NULLIF([ShippingAddress_City], N''), N'City'),
                    COALESCE(NULLIF([ShippingAddress_State], N''), N'State'),
                    COALESCE(NULLIF([ShippingAddress_PostalCode], N''), N'00000'),
                    COALESCE(NULLIF([ShippingAddress_Country], N''), N'MA')
                FROM [Orders];
                """);

            migrationBuilder.DropColumn(
                name: "ShippingAddress_City",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingAddress_Country",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingAddress_FullName",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingAddress_Line1",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingAddress_Line2",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingAddress_PostalCode",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingAddress_State",
                table: "Orders");
        }
    }
}
