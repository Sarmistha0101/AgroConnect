
from pathlib import Path
from zipfile import ZipFile

ROOT = Path("ai-service/data/plantvillage")
IMAGE_ROOT = ROOT / "images"
ARCHIVE = ROOT / "data.zip"

SPLIT_FILES = [
    ROOT / "splits/color_train.txt",
    ROOT / "splits/color_test.txt",
]

missing_paths = set()

# Find all missing images from both official split files.
for split_file in SPLIT_FILES:
    with open(split_file, "r", encoding="utf-8") as file:
        for line in file:
            relative_path = line.strip()

            if not relative_path:
                continue

            image_path = IMAGE_ROOT / relative_path

            if not image_path.exists():
                missing_paths.add(relative_path)

print("Missing color images:", len(missing_paths))

if not missing_paths:
    print("All color images are already available.")
    raise SystemExit

# Recover missing images directly from the original ZIP.
extracted = 0
not_found = []

with ZipFile(ARCHIVE, "r") as zip_file:
    archive_names = set(zip_file.namelist())

    for relative_path in sorted(missing_paths):
        matching_entry = next(
            (
                name for name in archive_names
                if name.endswith(relative_path)
            ),
            None
        )

        if matching_entry is None:
            not_found.append(relative_path)
            continue

        destination = IMAGE_ROOT / relative_path
        destination.parent.mkdir(parents=True, exist_ok=True)

        with zip_file.open(matching_entry) as source:
            with open(destination, "wb") as target:
                target.write(source.read())

        extracted += 1

print("\nRecovery completed.")
print("Images recovered:", extracted)
print("Still not found:", len(not_found))

if not_found:
    print("\nFirst 10 unavailable images:")
    for path in not_found[:10]:
        print(path)
