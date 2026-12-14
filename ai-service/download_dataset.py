
from pathlib import Path
import tensorflow_datasets as tfds

# Find the AI service folder
BASE_DIR = Path(__file__).resolve().parent

# Store the dataset inside ai-service/data/tfds
DATA_DIR = BASE_DIR / "data" / "tfds"
DATA_DIR.mkdir(parents=True, exist_ok=True)

print("Preparing PlantVillage dataset...")
print("Dataset location:", DATA_DIR)

# Select PlantVillage dataset
builder = tfds.builder(
    "plant_village",
    data_dir=str(DATA_DIR)
)

# Download and prepare the dataset
builder.download_and_prepare()

# Display dataset information
print("\nDataset download completed!")
print("Dataset:", builder.name)
print("Version:", builder.info.version)
print("Total images:", builder.info.splits["train"].num_examples)
print("Number of classes:", builder.info.features["label"].num_classes)

print("\nCrop disease categories:")

for label in builder.info.features["label"].names:
    print("-", label)
