
from pathlib import Path
import json

import numpy as np
import tensorflow as tf


# --------------------------------------------------
# 1. Model configuration
# --------------------------------------------------

AI_SERVICE_DIR = Path(__file__).resolve().parents[1]

MODEL_PATH = (
    AI_SERVICE_DIR
    / "models"
    / "crop_disease_finetuned.keras"
)

LABELS_PATH = (
    AI_SERVICE_DIR
    / "models"
    / "labels.json"
)

IMAGE_SIZE = (224, 224)

# Provisional threshold based on validation analysis.
UNCERTAINTY_MARGIN_THRESHOLD = 75.0


# --------------------------------------------------
# 2. Load model and labels
# --------------------------------------------------

if not MODEL_PATH.is_file():
    raise FileNotFoundError(
        f"Fine-tuned model not found: {MODEL_PATH}"
    )

if not LABELS_PATH.is_file():
    raise FileNotFoundError(
        f"Labels file not found: {LABELS_PATH}"
    )

print("Loading fine-tuned crop disease model...")

model = tf.keras.models.load_model(MODEL_PATH)

with open(LABELS_PATH, "r", encoding="utf-8") as file:
    labels = json.load(file)

if len(labels) != 38:
    raise ValueError(
        f"Expected 38 disease labels, found {len(labels)}."
    )

if model.output_shape[-1] != len(labels):
    raise ValueError(
        "Model output count does not match the number of labels."
    )

print("Fine-tuned model loaded successfully.")
print("Model:", MODEL_PATH.name)
print("Disease categories:", len(labels))


# --------------------------------------------------
# 3. Prepare image
# --------------------------------------------------

def preprocess_image(image):

    image = image.convert("RGB")

    image = image.resize(IMAGE_SIZE)

    image_array = np.array(
        image,
        dtype=np.float32
    )

    image_array = np.expand_dims(
        image_array,
        axis=0
    )

    return image_array


# --------------------------------------------------
# 4. Predict crop disease
# --------------------------------------------------

def predict_disease(image):

    processed_image = preprocess_image(image)

    predictions = model.predict(
        processed_image,
        verbose=0
    )[0]

    # Get the three highest predictions.
    top_indices = np.argsort(
        predictions
    )[::-1][:3]

    predicted_index = int(top_indices[0])
    second_index = int(top_indices[1])

    predicted_disease = labels[predicted_index]

    confidence = float(
        predictions[predicted_index]
    ) * 100

    second_confidence = float(
        predictions[second_index]
    ) * 100

    # Difference between the first and second predictions.
    prediction_margin = (
        confidence - second_confidence
    )

    # Determine whether the result needs additional caution.
    needs_expert_review = (
        prediction_margin < UNCERTAINTY_MARGIN_THRESHOLD
    )

    if needs_expert_review:
        warning_message = (
            "The AI model found competing possible predictions. "
            "This result is uncertain. Please consult an agricultural "
            "expert before making treatment decisions."
        )
    else:
        warning_message = (
            "The top prediction is clearly ahead of the second "
            "prediction, but this is not a confirmed diagnosis. "
            "Consult an agricultural expert before treatment."
        )

    top_predictions = []

    for index in top_indices:

        index = int(index)

        top_predictions.append({
            "disease": labels[index],
            "confidence": round(
                float(predictions[index]) * 100,
                2
            )
        })

    return {
        "predicted_disease": predicted_disease,
        "confidence": round(confidence, 2),
        "top_predictions": top_predictions,
        "prediction_margin": round(prediction_margin, 2),
        "needs_expert_review": needs_expert_review,
        "warning_message": warning_message
    }
