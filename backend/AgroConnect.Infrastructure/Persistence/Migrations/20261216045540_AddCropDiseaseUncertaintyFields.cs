using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AgroConnect.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCropDiseaseUncertaintyFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "NeedsExpertReview",
                table: "CropDiseasePredictions",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "PredictionMargin",
                table: "CropDiseasePredictions",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "WarningMessage",
                table: "CropDiseasePredictions",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "NeedsExpertReview",
                table: "CropDiseasePredictions");

            migrationBuilder.DropColumn(
                name: "PredictionMargin",
                table: "CropDiseasePredictions");

            migrationBuilder.DropColumn(
                name: "WarningMessage",
                table: "CropDiseasePredictions");
        }
    }
}
