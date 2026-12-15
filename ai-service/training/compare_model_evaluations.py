
from pathlib import Path
import csv

PROJECT_ROOT = Path(__file__).resolve().parents[1]

ORIGINAL_DIR = PROJECT_ROOT / "evaluation_reports"
FINETUNED_DIR = PROJECT_ROOT / "evaluation_reports_finetuned"
OUTPUT_DIR = PROJECT_ROOT / "evaluation_comparison"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

ORIGINAL_REPORT = ORIGINAL_DIR / "classification_report.csv"
FINETUNED_REPORT = FINETUNED_DIR / "classification_report.csv"

OUTPUT_FILE = OUTPUT_DIR / "model_comparison.csv"


def load_report(path):
    with open(path, "r", encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)
        return {
            row["Disease"]: row
            for row in reader
        }


print("\nLoading original and fine-tuned reports...")

original = load_report(ORIGINAL_REPORT)
finetuned = load_report(FINETUNED_REPORT)

if set(original) != set(finetuned):
    raise ValueError("The two reports contain different disease categories.")

comparison = []

for disease in original:

    old = original[disease]
    new = finetuned[disease]

    old_f1 = float(old["F1 Score"])
    new_f1 = float(new["F1 Score"])

    old_recall = float(old["Recall"])
    new_recall = float(new["Recall"])

    old_precision = float(old["Precision"])
    new_precision = float(new["Precision"])

    old_correct = int(old["Correct Predictions"])
    new_correct = int(new["Correct Predictions"])

    comparison.append({
        "Disease": disease,
        "Test Images": int(old["Test Images"]),
        "Original Correct": old_correct,
        "Fine-tuned Correct": new_correct,
        "Correct Difference": new_correct - old_correct,
        "Original Precision": old_precision,
        "Fine-tuned Precision": new_precision,
        "Precision Difference": round(new_precision - old_precision, 4),
        "Original Recall": old_recall,
        "Fine-tuned Recall": new_recall,
        "Recall Difference": round(new_recall - old_recall, 4),
        "Original F1": old_f1,
        "Fine-tuned F1": new_f1,
        "F1 Difference": round(new_f1 - old_f1, 4)
    })


comparison.sort(
    key=lambda row: row["F1 Difference"],
    reverse=True
)

with open(
    OUTPUT_FILE,
    "w",
    encoding="utf-8",
    newline=""
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=list(comparison[0].keys())
    )

    writer.writeheader()
    writer.writerows(comparison)


print("\n" + "=" * 75)
print("          ORIGINAL vs FINE-TUNED MODEL COMPARISON")
print("=" * 75)

print("\nTOP 10 IMPROVED DISEASE CATEGORIES")

for row in comparison[:10]:
    print(
        f'{row["Disease"]}\n'
        f'  Original F1: {row["Original F1"] * 100:.2f}%'
        f' | Fine-tuned F1: {row["Fine-tuned F1"] * 100:.2f}%'
        f' | Change: {row["F1 Difference"] * 100:+.2f} percentage points'
    )

print("\nTOP 10 DECLINED DISEASE CATEGORIES")

for row in sorted(
    comparison,
    key=lambda item: item["F1 Difference"]
)[:10]:

    print(
        f'{row["Disease"]}\n'
        f'  Original F1: {row["Original F1"] * 100:.2f}%'
        f' | Fine-tuned F1: {row["Fine-tuned F1"] * 100:.2f}%'
        f' | Change: {row["F1 Difference"] * 100:+.2f} percentage points'
    )

improved = sum(
    row["F1 Difference"] > 0
    for row in comparison
)

declined = sum(
    row["F1 Difference"] < 0
    for row in comparison
)

unchanged = len(comparison) - improved - declined

print("\n" + "=" * 75)
print("SUMMARY")
print("=" * 75)

print("Total disease categories:", len(comparison))
print("Improved categories:", improved)
print("Declined categories:", declined)
print("Unchanged categories:", unchanged)

print("\nComparison saved to:")
print(OUTPUT_FILE)

print("\nComparison completed successfully!")
