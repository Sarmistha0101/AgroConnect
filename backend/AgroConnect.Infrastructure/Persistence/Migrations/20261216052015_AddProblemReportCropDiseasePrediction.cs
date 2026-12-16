using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AgroConnect.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddProblemReportCropDiseasePrediction : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CropDiseasePredictionId",
                table: "ProblemReports",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProblemReports_CropDiseasePredictionId",
                table: "ProblemReports",
                column: "CropDiseasePredictionId",
                unique: true,
                filter: "[CropDiseasePredictionId] IS NOT NULL");

            migrationBuilder.AddForeignKey(
                name: "FK_ProblemReports_CropDiseasePredictions_CropDiseasePredictionId",
                table: "ProblemReports",
                column: "CropDiseasePredictionId",
                principalTable: "CropDiseasePredictions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProblemReports_CropDiseasePredictions_CropDiseasePredictionId",
                table: "ProblemReports");

            migrationBuilder.DropIndex(
                name: "IX_ProblemReports_CropDiseasePredictionId",
                table: "ProblemReports");

            migrationBuilder.DropColumn(
                name: "CropDiseasePredictionId",
                table: "ProblemReports");
        }
    }
}
