
from pathlib import Path
import json

import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

# --------------------------------------------------
# 1. Configuration
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[1]

DATA_DIR = PROJECT_ROOT / "data" / "plantvillage"
PREPARED_DIR = DATA_DIR / "prepared"
MODEL_DIR = PROJECT_ROOT / "models"

TRAIN_JSON = PREPARED_DIR / "train.json"
TEST_JSON = PREPARED_DIR / "test.json"
LABELS_JSON = PREPARED_DIR / "labels.json"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 5
SEED = 42

AUTOTUNE = tf.data.AUTOTUNE

# --------------------------------------------------
# 2. Load prepared metadata
# --------------------------------------------------

print("Loading dataset metadata...")

with open(TRAIN_JSON, "r", encoding="utf-8") as file:
    train_records = json.load(file)

with open(TEST_JSON, "r", encoding="utf-8") as file:
    test_records = json.load(file)

with open(LABELS_JSON, "r", encoding="utf-8") as file:
    labels = json.load(file)

class_to_index = {
    label: index
    for index, label in enumerate(labels)
}

print("Training images:", len(train_records))
print("Testing images:", len(test_records))
print("Categories:", len(labels))

# --------------------------------------------------
# 3. Convert records into TensorFlow datasets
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


def create_dataset(records, training=False):
    image_paths = [
        record["image"]
        for record in records
    ]

    label_ids = [
        class_to_index[record["label"]]
        for record in records
    ]

    dataset = tf.data.Dataset.from_tensor_slices(
        (image_paths, label_ids)
    )

    if training:
        dataset = dataset.shuffle(
            buffer_size=min(len(records), 10000),
            seed=SEED
        )

    dataset = dataset.map(
        load_image,
        num_parallel_calls=AUTOTUNE
    )

    dataset = dataset.batch(BATCH_SIZE)

    dataset = dataset.prefetch(AUTOTUNE)

    return dataset


print("Preparing TensorFlow datasets...")

# Split official training records into training and validation.
import random

random.seed(SEED)
random.shuffle(train_records)

validation_size = int(len(train_records) * 0.10)

validation_records = train_records[:validation_size]
actual_train_records = train_records[validation_size:]

print("Actual training images:", len(actual_train_records))
print("Validation images:", len(validation_records))
print("Official testing images:", len(test_records))

train_dataset = create_dataset(
    actual_train_records,
    training=True
)

validation_dataset = create_dataset(
    validation_records
)

test_dataset = create_dataset(
    test_records
)

# --------------------------------------------------
# 4. Build MobileNetV2 transfer-learning model
# --------------------------------------------------

print("Loading MobileNetV2 base model...")

base_model = keras.applications.MobileNetV2(
    input_shape=(224, 224, 3),
    include_top=False,
    weights="imagenet"
)

# Initially freeze pretrained layers.
base_model.trainable = False

inputs = keras.Input(
    shape=(224, 224, 3)
)

# MobileNetV2 expects pixel values in [-1, 1].
x = layers.Rescaling(
    scale=1.0 / 127.5,
    offset=-1
)(inputs)

x = base_model(
    x,
    training=False
)

x = layers.GlobalAveragePooling2D()(x)

x = layers.Dropout(0.2)(x)

outputs = layers.Dense(
    len(labels),
    activation="softmax"
)(x)

model = keras.Model(
    inputs=inputs,
    outputs=outputs
)

# --------------------------------------------------
# 5. Compile model
# --------------------------------------------------

model.compile(
    optimizer=keras.optimizers.Adam(
        learning_rate=0.001
    ),
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# --------------------------------------------------
# 6. Train model
# --------------------------------------------------

print("\nStarting model training...")

history = model.fit(
    train_dataset,
    validation_data=validation_dataset,
    epochs=EPOCHS
)

# --------------------------------------------------
# 7. Evaluate model
# --------------------------------------------------

print("\nEvaluating model...")

test_loss, test_accuracy = model.evaluate(
    test_dataset
)

print(f"\nTest Loss: {test_loss:.4f}")
print(f"Test Accuracy: {test_accuracy * 100:.2f}%")

# --------------------------------------------------
# 8. Save trained model and labels
# --------------------------------------------------

model_path = MODEL_DIR / "crop_disease_model.keras"

model.save(model_path)

with open(
    MODEL_DIR / "labels.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(labels, file, indent=2)

print("\nTraining completed!")
print("Model saved:", model_path)
print("Labels saved:", MODEL_DIR / "labels.json")
