using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddReferenceNameNotif : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Type",
                table: "Notifications",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.Sql(
                """
                UPDATE [Notifications]
                SET [Type] = CASE [Type]
                    WHEN N'0' THEN N'ProductCreated'
                    WHEN N'1' THEN N'ProductUpdated'
                    WHEN N'2' THEN N'ProductDeleted'
                    WHEN N'3' THEN N'OrderPlaced'
                    WHEN N'4' THEN N'OrderPaid'
                    WHEN N'5' THEN N'ApiKeyCreated'
                    WHEN N'6' THEN N'ApiKeyRevoked'
                    WHEN N'7' THEN N'AccountCreated'
                    WHEN N'8' THEN N'ProfileUpdated'
                    WHEN N'9' THEN N'AddressSaved'
                    WHEN N'10' THEN N'AvatarUpdated'
                    WHEN N'11' THEN N'AvatarRemoved'
                    WHEN N'12' THEN N'RoleChanged'
                    WHEN N'13' THEN N'UserDeleted'
                    WHEN N'14' THEN N'OrderReceived'
                    WHEN N'15' THEN N'PaymentFailed'
                    WHEN N'16' THEN N'OrderCancelled'
                    WHEN N'17' THEN N'OrderShipped'
                    WHEN N'18' THEN N'OrderDelivered'
                    WHEN N'19' THEN N'OrderRefunded'
                    ELSE [Type]
                END
                """);

            migrationBuilder.AddColumn<string>(
                name: "ReferenceName",
                table: "Notifications",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ReferenceName",
                table: "Notifications");

            migrationBuilder.Sql(
                """
                UPDATE [Notifications]
                SET [Type] = CASE [Type]
                    WHEN N'ProductCreated' THEN N'0'
                    WHEN N'ProductUpdated' THEN N'1'
                    WHEN N'ProductDeleted' THEN N'2'
                    WHEN N'OrderPlaced' THEN N'3'
                    WHEN N'OrderPaid' THEN N'4'
                    WHEN N'ApiKeyCreated' THEN N'5'
                    WHEN N'ApiKeyRevoked' THEN N'6'
                    WHEN N'AccountCreated' THEN N'7'
                    WHEN N'ProfileUpdated' THEN N'8'
                    WHEN N'AddressSaved' THEN N'9'
                    WHEN N'AvatarUpdated' THEN N'10'
                    WHEN N'AvatarRemoved' THEN N'11'
                    WHEN N'RoleChanged' THEN N'12'
                    WHEN N'UserDeleted' THEN N'13'
                    WHEN N'OrderReceived' THEN N'14'
                    WHEN N'PaymentFailed' THEN N'15'
                    WHEN N'OrderCancelled' THEN N'16'
                    WHEN N'OrderShipped' THEN N'17'
                    WHEN N'OrderDelivered' THEN N'18'
                    WHEN N'OrderRefunded' THEN N'19'
                    ELSE [Type]
                END
                """);

            migrationBuilder.AlterColumn<int>(
                name: "Type",
                table: "Notifications",
                type: "int",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);
        }
    }
}
