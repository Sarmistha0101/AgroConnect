using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AgroConnect.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCropCategory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CropCategoryId",
                table: "CropListings",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CropCategories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CropCategories", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CropListings_CropCategoryId",
                table: "CropListings",
                column: "CropCategoryId");

            migrationBuilder.AddForeignKey(
                name: "FK_CropListings_CropCategories_CropCategoryId",
                table: "CropListings",
                column: "CropCategoryId",
                principalTable: "CropCategories",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CropListings_CropCategories_CropCategoryId",
                table: "CropListings");

            migrationBuilder.DropTable(
                name: "CropCategories");

            migrationBuilder.DropIndex(
                name: "IX_CropListings_CropCategoryId",
                table: "CropListings");

            migrationBuilder.DropColumn(
                name: "CropCategoryId",
                table: "CropListings");
        }
    }
}
