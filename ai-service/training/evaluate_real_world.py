
from pathlib import Path
import csv

from PIL import Image, UnidentifiedImageError

from app.predictor import predict_disease


# --------------------------------------------------
# 1. Configuration
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[1]

IMAGE_DIR = PROJECT_ROOT / "data" / "real_world_test"
GROUND_TRUTH_PATH = IMAGE_DIR / "ground_truth.csv"

REPORT_DIR = PROJECT_ROOT / "evaluation_reports"
REPORT_PATH = REPORT_DIR / "real_world_predictions.csv"

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

REPORT_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# 2. Load actual disease labels
# --------------------------------------------------

if not GROUND_TRUTH_PATH.exists():
    raise FileNotFoundError(
        f"Ground-truth file not found: {GROUND_TRUTH_PATH}"
    )

with open(
    GROUND_TRUTH_PATH,
    "r",
    newline="",
    encoding="utf-8-sig"
) as file:
    reader = csv.DictReader(file)

    required_columns = {"Image", "Actual Disease"}

    if not required_columns.issubset(reader.fieldnames or []):
        raise ValueError(
            "Ground-truth CSV must contain Image and Actual Disease columns."
        )

    actual_labels = {
        row["Image"].strip(): row["Actual Disease"].strip()
        for row in reader
        if row["Image"].strip() and row["Actual Disease"].strip()
    }


# --------------------------------------------------
# 3. Find test images
# --------------------------------------------------

image_paths = sorted(
    path for path in IMAGE_DIR.iterdir()
    if path.is_file()
    and path.suffix.lower() in SUPPORTED_EXTENSIONS
)

if not image_paths:
    raise FileNotFoundError(
        f"No test images found in: {IMAGE_DIR}"
    )

print("\nReal-world AI model evaluation")
print("=" * 60)
print("Images found:", len(image_paths))
print("Ground-truth labels:", len(actual_labels))


# --------------------------------------------------
# 4. Predict and compare
# --------------------------------------------------

results = []

for image_path in image_paths:

    print(f"\nTesting: {image_path.name}")

    actual_disease = actual_labels.get(image_path.name, "")

    try:
        with Image.open(image_path) as image:
            image.load()
            prediction = predict_disease(image)

        predicted_disease = prediction["predicted_disease"]
        confidence = prediction["confidence"]
        margin = prediction["prediction_margin"]
        needs_review = prediction["needs_expert_review"]

        is_correct = (
            predicted_disease == actual_disease
            if actual_disease else None
        )

        print("Actual disease:", actual_disease or "Not labelled")
        print("Predicted disease:", predicted_disease)
        print("Confidence:", confidence, "%")
        print("Prediction margin:", margin, "%")
        print("Expert review:", needs_review)

        if is_correct is not None:
            print("Prediction correct:", is_correct)

        results.append({
            "Image": image_path.name,
            "Actual Disease": actual_disease,
            "Predicted Disease": predicted_disease,
            "Confidence Percent": confidence,
            "Prediction Margin": margin,
            "Needs Expert Review": needs_review,
            "Correct": is_correct if is_correct is not None else "",
            "Status": "Success",
            "Error": ""
        })

    except (UnidentifiedImageError, OSError) as error:

        print("Invalid image:", error)

        results.append({
            "Image": image_path.name,
            "Actual Disease": actual_disease,
            "Predicted Disease": "",
            "Confidence Percent": "",
            "Prediction Margin": "",
            "Needs Expert Review": "",
            "Correct": "",
            "Status": "Failed",
            "Error": str(error)
        })


# --------------------------------------------------
# 5. Calculate evaluation metrics
# --------------------------------------------------

successful = [
    result for result in results
    if result["Status"] == "Success"
]

labelled = [
    result for result in successful
    if result["Actual Disease"]
]

correct = sum(
    result["Correct"] is True
    for result in labelled
)

incorrect = len(labelled) - correct

accuracy = (
    correct / len(labelled) * 100
    if labelled else 0
)

review_count = sum(
    result["Needs Expert Review"] is True
    for result in successful
)

failed = len(results) - len(successful)


# --------------------------------------------------
# 6. Save detailed CSV report
# --------------------------------------------------

fieldnames = [
    "Image",
    "Actual Disease",
    "Predicted Disease",
    "Confidence Percent",
    "Prediction Margin",
    "Needs Expert Review",
    "Correct",
    "Status",
    "Error"
]

with open(
    REPORT_PATH,
    "w",
    newline="",
    encoding="utf-8"
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=fieldnames
    )

    writer.writeheader()
    writer.writerows(results)


# --------------------------------------------------
# 7. Display final summary
# --------------------------------------------------

print("\n" + "=" * 60)
print("REAL-WORLD EVALUATION SUMMARY")
print("=" * 60)

print("Total images:", len(results))
print("Successful predictions:", len(successful))
print("Failed images:", failed)
print("Images with actual labels:", len(labelled))
print("Correct predictions:", correct)
print("Incorrect predictions:", incorrect)
print(f"Accuracy: {accuracy:.2f}%")
print("Expert reviews recommended:", review_count)

print("\nCSV report saved:")
print(REPORT_PATH)

print("\nEvaluation completed.")
