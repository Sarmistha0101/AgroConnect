
from pathlib import Path
import csv
import json
import random

import numpy as np
import tensorflow as tf
from tensorflow import keras


# --------------------------------------------------
# 1. Configuration
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[1]

PREPARED_DIR = PROJECT_ROOT / "data" / "plantvillage" / "prepared"
MODEL_DIR = PROJECT_ROOT / "models"
REPORT_DIR = PROJECT_ROOT / "evaluation_reports_finetuned"

TRAIN_JSON = PREPARED_DIR / "train.json"
LABELS_JSON = MODEL_DIR / "labels.json"
MODEL_PATH = MODEL_DIR / "crop_disease_finetuned.keras"

OUTPUT_PATH = REPORT_DIR / "validation_margin_analysis.csv"

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
SEED = 42
AUTOTUNE = tf.data.AUTOTUNE

REPORT_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# 2. Reproduce original validation split
# --------------------------------------------------

print("\nLoading training metadata...")

with open(TRAIN_JSON, "r", encoding="utf-8") as file:
    train_records = json.load(file)

with open(LABELS_JSON, "r", encoding="utf-8") as file:
    labels = json.load(file)

if len(labels) != 38:
    raise ValueError("Expected 38 disease categories.")

class_to_index = {
    label: index for index, label in enumerate(labels)
}

random.seed(SEED)
random.shuffle(train_records)

validation_size = int(len(train_records) * 0.10)

validation_records = train_records[:validation_size]

print("Validation images:", len(validation_records))
print("Disease categories:", len(labels))


# --------------------------------------------------
# 3. Check images and model
# --------------------------------------------------

missing_images = [
    record["image"]
    for record in validation_records
    if not Path(record["image"]).is_file()
]

if missing_images:
    raise FileNotFoundError(
        f"{len(missing_images)} validation images are missing."
    )

if not MODEL_PATH.is_file():
    raise FileNotFoundError(MODEL_PATH)

model = keras.models.load_model(MODEL_PATH)

print("Fine-tuned model loaded successfully.")


# --------------------------------------------------
# 4. Prepare validation dataset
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
    record["image"] for record in validation_records
]

actual_labels = np.array([
    class_to_index[record["label"]]
    for record in validation_records
])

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
# 5. Generate predictions
# --------------------------------------------------

print("\nEvaluating validation images...")

predictions = model.predict(
    dataset,
    verbose=1
)

if predictions.shape[1] != len(labels):
    raise ValueError("Model output does not match labels.")

top_two = np.argsort(
    predictions,
    axis=1
)[:, -2:][:, ::-1]

first_indices = top_two[:, 0]
second_indices = top_two[:, 1]

rows = np.arange(len(predictions))

first_confidence = predictions[rows, first_indices] * 100
second_confidence = predictions[rows, second_indices] * 100

margins = first_confidence - second_confidence

correct = first_indices == actual_labels


# --------------------------------------------------
# 6. Save validation predictions
# --------------------------------------------------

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

    for index in range(len(validation_records)):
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

print("\nSaved:", OUTPUT_PATH)


# --------------------------------------------------
# 7. Overall validation metrics
# --------------------------------------------------

print("\n" + "=" * 75)
print("FINE-TUNED MODEL - VALIDATION RELIABILITY")
print("=" * 75)

print("Validation images:", len(correct))
print("Correct predictions:", int(correct.sum()))
print("Incorrect predictions:", int((~correct).sum()))
print("Accuracy:", round(correct.mean() * 100, 2), "%")
print("Average confidence:", round(first_confidence.mean(), 2), "%")
print("Average margin:", round(margins.mean(), 2))


# --------------------------------------------------
# 8. Margin range analysis
# --------------------------------------------------

print("\nVALIDATION MARGIN RANGE ANALYSIS")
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

    accuracy = correct[mask].mean() * 100

    print(
        f"{lower:>5.0f}-{min(upper, 100):<12.0f}"
        f"{count:<12}"
        f"{int(correct[mask].sum()):<12}"
        f"{int((~correct[mask]).sum()):<12}"
        f"{accuracy:<12.2f}"
    )


# --------------------------------------------------
# 9. Combined confidence and margin analysis
# --------------------------------------------------

print("\nCOMBINED CONFIDENCE AND MARGIN ANALYSIS")
print("-" * 75)

print(
    f"{'Rule':<30}"
    f"{'Images':<12}"
    f"{'Coverage':<12}"
    f"{'Accuracy':<12}"
    f"{'Errors':<10}"
)

rules = [
    ("Confidence >= 80%", first_confidence >= 80),
    ("Confidence >= 90%", first_confidence >= 90),
    ("Margin >= 50", margins >= 50),
    ("Margin >= 75", margins >= 75),
    (
        "Confidence >= 90 AND margin >= 50",
        (first_confidence >= 90) & (margins >= 50)
    ),
    (
        "Confidence >= 90 AND margin >= 75",
        (first_confidence >= 90) & (margins >= 75)
    )
]

for name, mask in rules:
    count = int(mask.sum())

    if count == 0:
        continue

    accuracy = correct[mask].mean() * 100
    coverage = count / len(correct) * 100
    errors = int((~correct[mask]).sum())

    print(
        f"{name:<30}"
        f"{count:<12}"
        f"{coverage:<12.2f}"
        f"{accuracy:<12.2f}"
        f"{errors:<10}"
    )


print("\nValidation analysis completed successfully.")
