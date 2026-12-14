
from pathlib import Path
from app.predictor import predict_disease

# Select one healthy tomato leaf image.
image_folder = (
    Path(__file__).parent
    / "data"
    / "plantvillage"
    / "images"
    / "raw"
    / "color"
    / "Tomato___healthy"
)

images = list(image_folder.glob("*.JPG"))

if not images:
    raise FileNotFoundError(
        f"No JPG test image found in {image_folder}"
    )

test_image = images[0]

print("\nTesting image:", test_image.name)

result = predict_disease(test_image)

print("\nPrediction Result")
print("-------------------------")
print("Predicted category:", result["predicted_disease"])
print("Confidence:", result["confidence"], "%")

print("\nTop 3 predictions:")

for prediction in result["top_predictions"]:
    print(
        prediction["disease"],
        "-",
        prediction["confidence"],
        "%"
    )
