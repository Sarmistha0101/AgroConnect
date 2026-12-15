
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

REPORT_DIR = PROJECT_ROOT / "evaluation_reports_finetuned"

TEST_JSON = PREPARED_DIR / "test.json"
LABELS_JSON = MODEL_DIR / "labels.json"
MODEL_PATH = MODEL_DIR / "crop_disease_finetuned.keras"

OUTPUT_PATH = REPORT_DIR / "prediction_margin_analysis.csv"

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
AUTOTUNE = tf.data.AUTOTUNE

REPORT_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# 2. Load test metadata and model
# --------------------------------------------------

print("\nLoading fine-tuned model and test data...")

with open(TEST_JSON, "r", encoding="utf-8") as file:
    test_records = json.load(file)

with open(LABELS_JSON, "r", encoding="utf-8") as file:
    labels = json.load(file)

if not test_records:
    raise ValueError("Test dataset is empty.")

if len(labels) != 38:
    raise ValueError("Expected exactly 38 disease labels.")

if not MODEL_PATH.is_file():
    raise FileNotFoundError(MODEL_PATH)

class_to_index = {
    label: index for index, label in enumerate(labels)
}

missing_images = [
    record["image"]
    for record in test_records
    if not Path(record["image"]).is_file()
]

if missing_images:
    raise FileNotFoundError(
        f"{len(missing_images)} test images are missing."
    )

image_paths = [
    record["image"] for record in test_records
]

actual_labels = np.array([
    class_to_index[record["label"]]
    for record in test_records
])

print("Test images:", len(test_records))
print("Disease categories:", len(labels))

model = keras.models.load_model(MODEL_PATH)

print("Fine-tuned model loaded successfully.")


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


dataset = tf.data.Dataset.from_tensor_slices(
    (image_paths, actual_labels)
)

dataset = dataset.map(
    load_image,
    num_parallel_calls=AUTOTUNE
)

dataset = dataset.batch(BATCH_SIZE)
dataset = dataset.prefetch(AUTOTUNE)


# --------------------------------------------------
# 4. Generate predictions
# --------------------------------------------------

print("\nGenerating predictions...")
print("This may take several minutes.")

predictions = model.predict(
    dataset,
    verbose=1
)

if predictions.shape[1] != len(labels):
    raise ValueError("Model output does not match label count.")

# Get the two highest-scoring classes.
top_two_indices = np.argsort(
    predictions,
    axis=1
)[:, -2:][:, ::-1]

first_indices = top_two_indices[:, 0]
second_indices = top_two_indices[:, 1]

first_confidence = predictions[
    np.arange(len(predictions)),
    first_indices
] * 100

second_confidence = predictions[
    np.arange(len(predictions)),
    second_indices
] * 100

# Difference in percentage points.
margins = first_confidence - second_confidence

correct = first_indices == actual_labels


# --------------------------------------------------
# 5. Save detailed results
# --------------------------------------------------

print("\nSaving prediction margin report...")

with open(
    OUTPUT_PATH,
    "w",
    newline="",
    encoding="utf-8"
) as file:

    fieldnames = [
        "Image",
        "Actual Disease",
        "Top 1 Disease",
        "Top 1 Confidence",
        "Top 2 Disease",
        "Top 2 Confidence",
        "Prediction Margin",
        "Correct"
    ]

    writer = csv.DictWriter(
        file,
        fieldnames=fieldnames
    )

    writer.writeheader()

    for index in range(len(test_records)):
        writer.writerow({
            "Image": image_paths[index],
            "Actual Disease": labels[actual_labels[index]],
            "Top 1 Disease": labels[first_indices[index]],
            "Top 1 Confidence": round(
                float(first_confidence[index]), 2
            ),
            "Top 2 Disease": labels[second_indices[index]],
            "Top 2 Confidence": round(
                float(second_confidence[index]), 2
            ),
            "Prediction Margin": round(
                float(margins[index]), 2
            ),
            "Correct": bool(correct[index])
        })

print("Saved:", OUTPUT_PATH)


# --------------------------------------------------
# 6. Overall results
# --------------------------------------------------

print("\n" + "=" * 75)
print("FINE-TUNED MODEL - TOP TWO PREDICTION ANALYSIS")
print("=" * 75)

print("Test images:", len(correct))
print("Correct predictions:", int(correct.sum()))
print("Incorrect predictions:", int((~correct).sum()))
print("Accuracy:", round(correct.mean() * 100, 2), "%")
print("Average prediction margin:", round(margins.mean(), 2))


# --------------------------------------------------
# 7. Margin range analysis
# --------------------------------------------------

print("\nPREDICTION MARGIN RANGE ANALYSIS")
print("-" * 75)

print(
    f"{'Margin Range':<18}"
    f"{'Images':<12}"
    f"{'Correct':<12}"
    f"{'Incorrect':<12}"
    f"{'Accuracy':<12}"
)

margin_bins = [
    0, 1, 2, 5, 10, 15, 20, 30, 50, 75, 100.01
]

for lower, upper in zip(
    margin_bins[:-1],
    margin_bins[1:]
):
    mask = (
        (margins >= lower) &
        (margins < upper)
    )

    count = int(mask.sum())

    if count == 0:
        continue

    bin_correct = correct[mask]

    accuracy = bin_correct.mean() * 100

    print(
        f"{lower:>5.0f}-{min(upper, 100):<12.0f}"
        f"{count:<12}"
        f"{int(bin_correct.sum()):<12}"
        f"{int((~bin_correct).sum()):<12}"
        f"{accuracy:<12.2f}"
    )


# --------------------------------------------------
# 8. Threshold analysis
# --------------------------------------------------

print("\nMINIMUM MARGIN THRESHOLD ANALYSIS")
print("-" * 75)

print(
    f"{'Margin':<14}"
    f"{'Images':<12}"
    f"{'Coverage':<14}"
    f"{'Accuracy':<14}"
    f"{'Errors':<12}"
)

for threshold in [1, 2, 5, 10, 15, 20, 30, 50]:
    mask = margins >= threshold
    count = int(mask.sum())

    if count == 0:
        continue

    accuracy = correct[mask].mean() * 100
    coverage = count / len(correct) * 100
    errors = int((~correct[mask]).sum())

    print(
        f"{threshold:<14}"
        f"{count:<12}"
        f"{coverage:<14.2f}"
        f"{accuracy:<14.2f}"
        f"{errors:<12}"
    )


print("\nAnalysis completed successfully.")
