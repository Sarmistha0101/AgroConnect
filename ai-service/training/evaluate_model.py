
from pathlib import Path
import csv
import json

import numpy as np
import tensorflow as tf
from tensorflow import keras

# --------------------------------------------------
# 1. Configuration
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[1]

DATA_DIR = PROJECT_ROOT / "data" / "plantvillage"
PREPARED_DIR = DATA_DIR / "prepared"
MODEL_DIR = PROJECT_ROOT / "models"
REPORT_DIR = PROJECT_ROOT / "evaluation_reports"

TEST_JSON = PREPARED_DIR / "test.json"
LABELS_JSON = MODEL_DIR / "labels.json"
MODEL_PATH = MODEL_DIR / "crop_disease_finetuned.keras"

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
AUTOTUNE = tf.data.AUTOTUNE

EXPERT_REVIEW_MARGIN_THRESHOLD = 75.0

REPORT_DIR.mkdir(parents=True, exist_ok=True)

# --------------------------------------------------
# 2. Load model, labels and test metadata
# --------------------------------------------------

print("\nLoading model and test metadata...")

with open(TEST_JSON, "r", encoding="utf-8") as file:
    test_records = json.load(file)

with open(LABELS_JSON, "r", encoding="utf-8") as file:
    labels = json.load(file)

if not test_records:
    raise ValueError("The test dataset is empty.")

if len(labels) != 38:
    raise ValueError(f"Expected 38 labels, found {len(labels)}.")

class_to_index = {
    label: index for index, label in enumerate(labels)
}

unknown_labels = sorted({
    record["label"]
    for record in test_records
    if record["label"] not in class_to_index
})

if unknown_labels:
    raise ValueError(f"Unknown test labels: {unknown_labels}")

missing_images = [
    record["image"]
    for record in test_records
    if not Path(record["image"]).is_file()
]

if missing_images:
    raise FileNotFoundError(
        f"{len(missing_images)} test images are missing. "
        f"First missing image: {missing_images[0]}"
    )

print("Test images:", len(test_records))
print("Disease categories:", len(labels))

print("\nLoading trained model...")
model = keras.models.load_model(MODEL_PATH)

print("Model loaded successfully.")

# --------------------------------------------------
# 3. Prepare test dataset
# --------------------------------------------------

def load_image(image_path, label):
    image = tf.io.read_file(image_path)

    image = tf.io.decode_jpeg(
        image,
        channels=3
    )

    image = tf.image.resize(
        image,
        IMAGE_SIZE
    )

    image = tf.cast(image, tf.float32)

    return image, label


image_paths = [
    record["image"] for record in test_records
]

actual_labels = np.array([
    class_to_index[record["label"]]
    for record in test_records
])

test_dataset = tf.data.Dataset.from_tensor_slices(
    (image_paths, actual_labels)
)

test_dataset = test_dataset.map(
    load_image,
    num_parallel_calls=AUTOTUNE
)

test_dataset = test_dataset.batch(BATCH_SIZE)
test_dataset = test_dataset.prefetch(AUTOTUNE)

# --------------------------------------------------
# 4. Generate predictions
# --------------------------------------------------

print("\nEvaluating model on official test images...")
print("This may take several minutes.")

predictions = model.predict(
    test_dataset,
    verbose=1
)

predicted_labels = np.argmax(
    predictions,
    axis=1
)

# --------------------------------------------------
# 5. Calculate confidence and prediction margin
# --------------------------------------------------

confidence_scores = np.max(predictions, axis=1)

top_two_probabilities = np.sort(
    predictions,
    axis=1
)[:, -2:]

prediction_margins = (
    top_two_probabilities[:, 1] -
    top_two_probabilities[:, 0]
) * 100

expert_review_flags = (
    prediction_margins < EXPERT_REVIEW_MARGIN_THRESHOLD
)

# --------------------------------------------------
# 6. Save all predictions
# --------------------------------------------------

all_predictions_path = REPORT_DIR / "all_predictions.csv"

all_prediction_rows = []

for index, record in enumerate(test_records):

    actual_index = actual_labels[index]
    predicted_index = predicted_labels[index]

    actual_disease = labels[actual_index]
    predicted_disease = labels[predicted_index]

    confidence = float(confidence_scores[index]) * 100

    is_correct = actual_index == predicted_index

    image_path = record.get(
        "image",
        record.get("image_path", "")
    )

    all_prediction_rows.append({
        "Image": image_path,
        "Actual Disease": actual_disease,
        "Predicted Disease": predicted_disease,
        "Confidence Percent": round(confidence, 2),
        "Prediction Margin": round(
            float(prediction_margins[index]), 2
        ),
        "Needs Expert Review": bool(
            expert_review_flags[index]
        ),
        "Correct": is_correct
    })

with open(
    all_predictions_path,
    "w",
    newline="",
    encoding="utf-8"
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=[
            "Image",
            "Actual Disease",
            "Predicted Disease",
            "Confidence Percent",
            "Prediction Margin",
            "Needs Expert Review",
            "Correct"
        ]
    )

    writer.writeheader()
    writer.writerows(all_prediction_rows)

print("\nAll prediction details saved:", all_predictions_path)

# --------------------------------------------------
# 7. Calculate Expected Calibration Error
# --------------------------------------------------

ece = 0.0
number_of_bins = 10

for bin_index in range(number_of_bins):

    lower = bin_index / number_of_bins
    upper = (bin_index + 1) / number_of_bins

    if bin_index == number_of_bins - 1:
        mask = (
            (confidence_scores >= lower) &
            (confidence_scores <= upper)
        )
    else:
        mask = (
            (confidence_scores >= lower) &
            (confidence_scores < upper)
        )

    count = int(np.sum(mask))

    if count == 0:
        continue

    bin_accuracy = float(
        np.mean(
            predicted_labels[mask] == actual_labels[mask]
        )
    )

    bin_confidence = float(
        np.mean(confidence_scores[mask])
    )

    ece += (count / len(actual_labels)) * abs(
        bin_accuracy - bin_confidence
    )

print("\n" + "=" * 60)
print("MODEL CONFIDENCE CALIBRATION")
print("=" * 60)

print(
    "Expected Calibration Error (ECE):",
    round(ece * 100, 2),
    "%"
)

# --------------------------------------------------
# 8. Save misclassified predictions
# --------------------------------------------------

misclassified_path = REPORT_DIR / "misclassified_predictions.csv"

with open(
    misclassified_path,
    "w",
    newline="",
    encoding="utf-8"
) as file:

    writer = csv.writer(file)

    writer.writerow([
        "Image",
        "Actual Disease",
        "Predicted Disease",
        "Confidence Percent",
        "Prediction Margin",
        "Needs Expert Review"
    ])

    for index, predicted_index in enumerate(predicted_labels):

        actual_index = actual_labels[index]

        if actual_index != predicted_index:

            writer.writerow([
                image_paths[index],
                labels[actual_index],
                labels[predicted_index],
                round(float(confidence_scores[index]) * 100, 2),
                round(float(prediction_margins[index]), 2),
                bool(expert_review_flags[index])
            ])

print(
    "\nMisclassified predictions saved:",
    misclassified_path
)

# --------------------------------------------------
# 9. Calculate confusion matrix
# --------------------------------------------------

number_of_classes = len(labels)

confusion_matrix = np.zeros(
    (number_of_classes, number_of_classes),
    dtype=np.int64
)

np.add.at(
    confusion_matrix,
    (actual_labels, predicted_labels),
    1
)

true_positives = np.diag(confusion_matrix)

actual_counts = confusion_matrix.sum(axis=1)
predicted_counts = confusion_matrix.sum(axis=0)

precision = np.divide(
    true_positives,
    predicted_counts,
    out=np.zeros(number_of_classes, dtype=float),
    where=predicted_counts != 0
)

recall = np.divide(
    true_positives,
    actual_counts,
    out=np.zeros(number_of_classes, dtype=float),
    where=actual_counts != 0
)

f1_score = np.divide(
    2 * precision * recall,
    precision + recall,
    out=np.zeros(number_of_classes, dtype=float),
    where=(precision + recall) != 0
)

# --------------------------------------------------
# 10. Calculate overall metrics
# --------------------------------------------------

total_images = len(actual_labels)

correct_predictions = int(np.sum(
    actual_labels == predicted_labels
))

accuracy = correct_predictions / total_images

macro_precision = float(np.mean(precision))
macro_recall = float(np.mean(recall))
macro_f1 = float(np.mean(f1_score))

weighted_precision = float(
    np.average(precision, weights=actual_counts)
)

weighted_recall = float(
    np.average(recall, weights=actual_counts)
)

weighted_f1 = float(
    np.average(f1_score, weights=actual_counts)
)

# --------------------------------------------------
# 11. Save classification report
# --------------------------------------------------

report_path = REPORT_DIR / "classification_report.csv"

with open(
    report_path,
    "w",
    newline="",
    encoding="utf-8"
) as file:

    writer = csv.writer(file)

    writer.writerow([
        "Disease",
        "Test Images",
        "Correct Predictions",
        "Precision",
        "Recall",
        "F1 Score"
    ])

    for index, label in enumerate(labels):
        writer.writerow([
            label,
            int(actual_counts[index]),
            int(true_positives[index]),
            round(float(precision[index]), 4),
            round(float(recall[index]), 4),
            round(float(f1_score[index]), 4)
        ])

# --------------------------------------------------
# 12. Save confusion matrix
# --------------------------------------------------

confusion_path = REPORT_DIR / "confusion_matrix.csv"

with open(
    confusion_path,
    "w",
    newline="",
    encoding="utf-8"
) as file:

    writer = csv.writer(file)

    writer.writerow(["Actual / Predicted"] + labels)

    for index, label in enumerate(labels):
        writer.writerow([
            label,
            *confusion_matrix[index].tolist()
        ])

# --------------------------------------------------
# 13. Save evaluation summary
# --------------------------------------------------

summary = {
    "model": "MobileNetV2",
    "test_images": total_images,
    "correct_predictions": correct_predictions,
    "incorrect_predictions": total_images - correct_predictions,
    "accuracy_percent": round(accuracy * 100, 2),
    "macro_precision_percent": round(macro_precision * 100, 2),
    "macro_recall_percent": round(macro_recall * 100, 2),
    "macro_f1_percent": round(macro_f1 * 100, 2),
    "weighted_precision_percent": round(weighted_precision * 100, 2),
    "weighted_recall_percent": round(weighted_recall * 100, 2),
    "weighted_f1_percent": round(weighted_f1 * 100, 2),
    "number_of_classes": number_of_classes,
    "expert_review_margin_threshold": EXPERT_REVIEW_MARGIN_THRESHOLD,
    "expert_review_count": int(np.sum(expert_review_flags))
}

summary_path = REPORT_DIR / "evaluation_summary.json"

with open(
    summary_path,
    "w",
    encoding="utf-8"
) as file:

    json.dump(summary, file, indent=4)

# --------------------------------------------------
# 14. Display results
# --------------------------------------------------

print("\n" + "=" * 55)
print("       CROP DISEASE MODEL EVALUATION")
print("=" * 55)

print(f"Test Images       : {total_images}")
print(f"Correct           : {correct_predictions}")
print(f"Incorrect         : {total_images - correct_predictions}")

print(f"\nAccuracy          : {accuracy * 100:.2f}%")

print("\nMacro Metrics")
print(f"Precision         : {macro_precision * 100:.2f}%")
print(f"Recall            : {macro_recall * 100:.2f}%")
print(f"F1 Score          : {macro_f1 * 100:.2f}%")

print("\nWeighted Metrics")
print(f"Precision         : {weighted_precision * 100:.2f}%")
print(f"Recall            : {weighted_recall * 100:.2f}%")
print(f"F1 Score          : {weighted_f1 * 100:.2f}%")

print("\nExpert Review Analysis")
print(f"Margin Threshold  : {EXPERT_REVIEW_MARGIN_THRESHOLD}")
print(f"Review Required   : {int(np.sum(expert_review_flags))}")

print("\nEvaluation reports saved:")
print(all_predictions_path)
print(misclassified_path)
print(report_path)
print(confusion_path)
print(summary_path)

print("\nEvaluation completed successfully!")
