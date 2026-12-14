
from pathlib import Path
import json

import numpy as np
import tensorflow as tf
from PIL import Image


# -----------------------------------------
# 1. Model paths
# -----------------------------------------

APP_DIR = Path(__file__).resolve().parent
AI_SERVICE_DIR = APP_DIR.parent

MODEL_PATH = AI_SERVICE_DIR / "models" / "crop_disease_model.keras"
LABELS_PATH = AI_SERVICE_DIR / "models" / "labels.json"

IMAGE_SIZE = (224, 224)


# -----------------------------------------
# 2. Load trained model and labels
# -----------------------------------------

print("Loading AgroConnect crop disease model...")

model = tf.keras.models.load_model(MODEL_PATH)

with open(LABELS_PATH, "r", encoding="utf-8") as file:
    labels = json.load(file)

print("Model loaded successfully!")
print("Available disease categories:", len(labels))


# -----------------------------------------
# 3. Prepare uploaded image
# -----------------------------------------

def preprocess_image(image_file):
    image = Image.open(image_file)

    # Convert image into RGB format.
    image = image.convert("RGB")

    # Resize to the same dimensions used during training.
    image = image.resize(IMAGE_SIZE)

    # Convert image to NumPy array.
    image_array = np.array(image, dtype=np.float32)

    # Add batch dimension: (224, 224, 3)
    image_array = np.expand_dims(image_array, axis=0)

    return image_array


# -----------------------------------------
# 4. Predict crop disease
# -----------------------------------------

def predict_disease(image_file):

    image_array = preprocess_image(image_file)

    predictions = model.predict(
        image_array,
        verbose=0
    )

    predicted_index = int(np.argmax(predictions[0]))

    confidence = float(
        predictions[0][predicted_index]
    )

    predicted_label = labels[predicted_index]

    # Return the three highest scoring categories.
    top_indices = np.argsort(
        predictions[0]
    )[-3:][::-1]

    top_predictions = []

    for index in top_indices:
        top_predictions.append({
            "disease": labels[int(index)],
            "confidence": round(
                float(predictions[0][index]) * 100, 2
            )
        })

    return {
        "predicted_disease": predicted_label,
        "confidence": round(confidence * 100, 2),
        "top_predictions": top_predictions
    }
