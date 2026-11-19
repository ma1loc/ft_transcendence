using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ProductImages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Images",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    OriginalName = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Url = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContentType = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Size = table.Column<long>(type: "bigint", nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false),
                    ProductId = table.Column<int>(type: "int", nullable: true),
                    StorageKey = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: true),
                    UploadedByUserId = table.Column<string>(type: "nvarchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Images", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Images_AspNetUsers_UploadedByUserId",
                        column: x => x.UploadedByUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Images_Products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Images_ProductId_SortOrder",
                table: "Images",
                columns: new[] { "ProductId", "SortOrder" });

            migrationBuilder.CreateIndex(
                name: "IX_Images_StorageKey",
                table: "Images",
                column: "StorageKey",
                unique: true,
                filter: "[StorageKey] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Images_UploadedByUserId",
                table: "Images",
                column: "UploadedByUserId");

            // Preserve URL references before removing the legacy product column.
            // A null storage key prevents the service from deleting external/seed files.
            migrationBuilder.Sql("""
                INSERT INTO [Images]
                    ([OriginalName], [StorageKey], [Url], [ContentType],
                     [UploadedByUserId], [Size], [SortOrder], [ProductId])
                SELECT
                    LEFT(RIGHT([PictureUrl], CHARINDEX(N'/', REVERSE([PictureUrl]) + N'/') - 1), 255),
                    NULL,
                    [PictureUrl],
                    CASE
                        WHEN LOWER([PictureUrl]) LIKE N'%.webp' THEN N'image/webp'
                        WHEN LOWER([PictureUrl]) LIKE N'%.png' THEN N'image/png'
                        WHEN LOWER([PictureUrl]) LIKE N'%.jpg' OR LOWER([PictureUrl]) LIKE N'%.jpeg' THEN N'image/jpeg'
                        WHEN LOWER([PictureUrl]) LIKE N'%.gif' THEN N'image/gif'
                        ELSE N'application/octet-stream'
                    END,
                    [OwnerId], 0, 0, [Id]
                FROM [Products]
                WHERE NULLIF(LTRIM(RTRIM([PictureUrl])), N'') IS NOT NULL;
                """);

            migrationBuilder.DropColumn(
                name: "PictureUrl",
                table: "Products");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PictureUrl",
                table: "Products",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql("""
                UPDATE p
                SET [PictureUrl] = COALESCE((
                    SELECT TOP (1) i.[Url]
                    FROM [Images] i
                    WHERE i.[ProductId] = p.[Id]
                    ORDER BY i.[SortOrder], i.[Id]
                ), N'')
                FROM [Products] p;
                """);

            migrationBuilder.DropTable(
                name: "Images");
        }
    }
}
