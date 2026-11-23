using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations;

public partial class AddAddressFullName : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Add as nullable initially so existing addresses can be backfilled.
        migrationBuilder.AddColumn<string>(
            name: "FullName",
            table: "Addresses",
            type: "nvarchar(200)",
            maxLength: 200,
            nullable: true);

        // Use the linked account's name for existing addresses.
        // A clear placeholder handles legacy/orphaned addresses without names.
        // Users can replace that placeholder via PUT /api/account/address.
        migrationBuilder.Sql("""
            UPDATE a
            SET a.[FullName] = COALESCE(
                NULLIF(
                    LEFT(
                        LTRIM(RTRIM(CONCAT(u.[FirstName], N' ', u.[LastName]))),
                        200
                    ),
                    N''
                ),
                N'Name not provided'
            )
            FROM [Addresses] AS a
            OUTER APPLY (
                SELECT TOP (1) [FirstName], [LastName]
                FROM [AspNetUsers] AS u
                WHERE u.[AddressId] = a.[Id]
                ORDER BY u.[Id]
            ) AS u;
            """);

        migrationBuilder.AlterColumn<string>(
            name: "FullName",
            table: "Addresses",
            type: "nvarchar(200)",
            maxLength: 200,
            nullable: false,
            oldClrType: typeof(string),
            oldType: "nvarchar(200)",
            oldMaxLength: 200,
            oldNullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "FullName",
            table: "Addresses");
    }
}
