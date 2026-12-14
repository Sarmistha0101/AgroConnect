
from pathlib import Path
import json

ROOT = Path("ai-service/data/plantvillage")
IMAGE_ROOT = ROOT / "images"
OUTPUT_DIR = ROOT / "prepared"

TRAIN_FILE = ROOT / "splits/color_train.txt"
TEST_FILE = ROOT / "splits/color_test.txt"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

def read_split(file_path):
    records = []

    with open(file_path, "r", encoding="utf-8") as file:
        for line in file:
            relative_path = line.strip()

            if not relative_path:
                continue

            image_path = IMAGE_ROOT / relative_path

            if not image_path.is_file():
                raise FileNotFoundError(
                    f"Dataset image is missing: {image_path}"
                )

            # Example: Apple___Apple_scab -> Apple___Apple_scab
            category = Path(relative_path).parent.name

            records.append({
                "image": str(image_path.resolve()),
                "label": category
            })

    return records


print("Reading training images...")
train_records = read_split(TRAIN_FILE)

print("Reading testing images...")
test_records = read_split(TEST_FILE)

train_labels = {record["label"] for record in train_records}
test_labels = {record["label"] for record in test_records}

if train_labels != test_labels:
    raise ValueError("Training and testing categories do not match.")

if len(train_labels) != 38:
    raise ValueError(
        f"Expected 38 categories, found {len(train_labels)}"
    )

train_output = OUTPUT_DIR / "train.json"
test_output = OUTPUT_DIR / "test.json"
labels_output = OUTPUT_DIR / "labels.json"

with open(train_output, "w", encoding="utf-8") as file:
    json.dump(train_records, file, indent=2)

with open(test_output, "w", encoding="utf-8") as file:
    json.dump(test_records, file, indent=2)

labels = sorted(train_labels)

with open(labels_output, "w", encoding="utf-8") as file:
    json.dump(labels, file, indent=2)

print("\nDataset preparation completed!")
print("Training images:", len(train_records))
print("Testing images:", len(test_records))
print("Categories:", len(labels))
print("Training metadata:", train_output)
print("Testing metadata:", test_output)
print("Labels:", labels_output)

