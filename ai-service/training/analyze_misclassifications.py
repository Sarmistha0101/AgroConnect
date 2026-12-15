
import pandas as pd
from pathlib import Path

report_path = Path("evaluation_reports/misclassified_predictions.csv")

df = pd.read_csv(report_path)

print("\n" + "=" * 75)
print("MISCLASSIFICATION CONFIDENCE ANALYSIS")
print("=" * 75)

print("\nOverall incorrect predictions:")
print("Total incorrect:", len(df))
print("Average confidence:",
      round(df["Confidence Percent"].mean(), 2), "%")
print("Highest confidence:",
      round(df["Confidence Percent"].max(), 2), "%")
print("Lowest confidence:",
      round(df["Confidence Percent"].min(), 2), "%")

print("\n" + "=" * 75)
print("CONFIDENCE GROUPS")
print("=" * 75)

bins = [0, 40, 60, 80, 100]
labels = [
    "Below 40%",
    "40% to 60%",
    "60% to 80%",
    "80% to 100%"
]

df["Confidence Group"] = pd.cut(
    df["Confidence Percent"],
    bins=bins,
    labels=labels,
    include_lowest=True
)

print(df["Confidence Group"].value_counts().sort_index())

print("\n" + "=" * 75)
print("MOST OVERCONFIDENT WRONG PREDICTIONS")
print("=" * 75)

columns = [
    "Actual Disease",
    "Predicted Disease",
    "Confidence Percent"
]

print(
    df.sort_values(
        "Confidence Percent",
        ascending=False
    )[columns].head(15).to_string(index=False)
)

output_path = Path(
    "evaluation_reports/confidence_analysis.csv"
)

df.to_csv(output_path, index=False)

print("\nAnalysis saved to:", output_path)
