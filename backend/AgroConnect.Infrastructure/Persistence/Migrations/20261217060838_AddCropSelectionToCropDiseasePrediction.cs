using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AgroConnect.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCropSelectionToCropDiseasePrediction : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "CropMismatch",
                table: "CropDiseasePredictions",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PredictedCrop",
                table: "CropDiseasePredictions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SelectedCrop",
                table: "CropDiseasePredictions",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CropMismatch",
                table: "CropDiseasePredictions");

            migrationBuilder.DropColumn(
                name: "PredictedCrop",
                table: "CropDiseasePredictions");

            migrationBuilder.DropColumn(
                name: "SelectedCrop",
                table: "CropDiseasePredictions");
        }
    }
}
