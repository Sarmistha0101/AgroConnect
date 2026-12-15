
import pandas as pd
import numpy as np
from pathlib import Path

file_path = Path("evaluation_reports/all_predictions.csv")

df = pd.read_csv(file_path)

# Convert percentage confidence into a value from 0 to 1
confidence = df["Confidence Percent"].to_numpy() / 100.0

# Convert Correct column into boolean values
correct = (
    df["Correct"]
    .astype(str)
    .str.lower()
    .map({"true": True, "false": False})
    .to_numpy()
)

print("=" * 70)
print("CROP DISEASE MODEL - CONFIDENCE CALIBRATION")
print("=" * 70)

print("Total test images:", len(df))
print("Correct predictions:", int(correct.sum()))
print("Incorrect predictions:", int((~correct).sum()))
print("Accuracy:", round(correct.mean() * 100, 2), "%")
print("Average confidence:", round(confidence.mean() * 100, 2), "%")

# Calculate Expected Calibration Error
number_of_bins = 10
ece = 0.0

print("\n" + "=" * 70)
print("CONFIDENCE BIN ANALYSIS")
print("=" * 70)

print(
    f"{'Confidence Range':<20}"
    f"{'Images':<12}"
    f"{'Accuracy':<15}"
    f"{'Avg Confidence':<18}"
)

for index in range(number_of_bins):

    lower = index / number_of_bins
    upper = (index + 1) / number_of_bins

    if index == number_of_bins - 1:
        mask = (
            (confidence >= lower) &
            (confidence <= upper)
        )
    else:
        mask = (
            (confidence >= lower) &
            (confidence < upper)
        )

    count = int(mask.sum())

    if count == 0:
        continue

    bin_accuracy = correct[mask].mean()
    bin_confidence = confidence[mask].mean()

    ece += (
        count / len(df)
    ) * abs(bin_accuracy - bin_confidence)

    print(
        f"{lower*100:5.0f}-{upper*100:3.0f}%"
        f"{count:<12}"
        f"{bin_accuracy*100:<15.2f}"
        f"{bin_confidence*100:<18.2f}"
    )

print("\n" + "=" * 70)
print("FINAL CALIBRATION RESULT")
print("=" * 70)

print("Expected Calibration Error (ECE):",
      round(ece * 100, 2), "%")

print("\nInterpretation:")
print("Lower ECE generally indicates better calibration.")
print("ECE measures the average confidence-accuracy gap")
print("across the selected confidence bins.")

# Save results
output_path = Path(
    "evaluation_reports/calibration_summary.txt"
)

with open(output_path, "w", encoding="utf-8") as file:
    file.write(f"Test images: {len(df)}\n")
    file.write(f"Accuracy: {correct.mean() * 100:.2f}%\n")
    file.write(f"Average confidence: {confidence.mean() * 100:.2f}%\n")
    file.write(f"ECE: {ece * 100:.2f}%\n")

print("\nSaved:", output_path)
