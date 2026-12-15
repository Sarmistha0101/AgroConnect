
from pathlib import Path
import json
import random

import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

# --------------------------------------------------
# 1. Configuration
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[1]

PREPARED_DIR = PROJECT_ROOT / "data" / "plantvillage" / "prepared"
MODEL_DIR = PROJECT_ROOT / "models"

TRAIN_JSON = PREPARED_DIR / "train.json"
LABELS_JSON = PREPARED_DIR / "labels.json"

ORIGINAL_MODEL = MODEL_DIR / "crop_disease_model.keras"
CANDIDATE_MODEL = MODEL_DIR / "crop_disease_finetuned.keras"

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 5
SEED = 42
LEARNING_RATE = 0.00001
UNFREEZE_LAST_LAYERS = 30

AUTOTUNE = tf.data.AUTOTUNE

# --------------------------------------------------
# 2. Load metadata
# --------------------------------------------------

print("Loading training metadata...")

with open(TRAIN_JSON, "r", encoding="utf-8") as file:
    train_records = json.load(file)

with open(LABELS_JSON, "r", encoding="utf-8") as file:
    labels = json.load(file)

class_to_index = {
    label: index
    for index, label in enumerate(labels)
}

print("Total training records:", len(train_records))
print("Number of categories:", len(labels))

# Reproduce the original train/validation split.
random.seed(SEED)
random.shuffle(train_records)

validation_size = int(len(train_records) * 0.10)

validation_records = train_records[:validation_size]
actual_train_records = train_records[validation_size:]

print("Training images:", len(actual_train_records))
print("Validation images:", len(validation_records))

# --------------------------------------------------
# 3. Prepare TensorFlow datasets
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


train_dataset = create_dataset(
    actual_train_records,
    training=True
)

validation_dataset = create_dataset(
    validation_records
)

# --------------------------------------------------
# 4. Load the existing trained model
# --------------------------------------------------

print("\nLoading existing trained model...")

model = keras.models.load_model(
    ORIGINAL_MODEL
)

print("Original model loaded successfully.")

# Find the nested MobileNetV2 model.
base_model = next(
    layer
    for layer in model.layers
    if isinstance(layer, keras.Model)
)

print("Base model:", base_model.name)

# --------------------------------------------------
# 5. Unfreeze the final 30 layers
# --------------------------------------------------

print("\nConfiguring fine-tuning...")

base_model.trainable = True

# Freeze earlier layers.
for layer in base_model.layers[:-UNFREEZE_LAST_LAYERS]:
    layer.trainable = False

# Keep Batch Normalization layers frozen.
for layer in base_model.layers:
    if isinstance(layer, layers.BatchNormalization):
        layer.trainable = False

trainable_layers = sum(
    1 for layer in base_model.layers
    if layer.trainable
)

print("Total MobileNetV2 layers:", len(base_model.layers))
print("Trainable MobileNetV2 layers:", trainable_layers)

# --------------------------------------------------
# 6. Compile with a smaller learning rate
# --------------------------------------------------

model.compile(
    optimizer=keras.optimizers.Adam(
        learning_rate=LEARNING_RATE
    ),
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

# --------------------------------------------------
# 7. Training callbacks
# --------------------------------------------------

callbacks = [

    keras.callbacks.ModelCheckpoint(
        filepath=str(CANDIDATE_MODEL),
        monitor="val_loss",
        save_best_only=True,
        verbose=1
    ),

    keras.callbacks.EarlyStopping(
        monitor="val_loss",
        patience=2,
        restore_best_weights=True,
        verbose=1
    ),

    keras.callbacks.ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.2,
        patience=1,
        min_lr=1e-7,
        verbose=1
    )
]

# --------------------------------------------------
# 8. Fine-tune the model
# --------------------------------------------------

print("\nStarting fine-tuning...")

history = model.fit(
    train_dataset,
    validation_data=validation_dataset,
    epochs=EPOCHS,
    callbacks=callbacks
)

# --------------------------------------------------
# 9. Save final candidate
# --------------------------------------------------

model.save(CANDIDATE_MODEL)

print("\nFine-tuning completed!")
print("Candidate model:", CANDIDATE_MODEL)

print("\nOriginal model remains unchanged:")
print(ORIGINAL_MODEL)
