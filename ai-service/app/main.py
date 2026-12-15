
from io import BytesIO

from PIL import Image, UnidentifiedImageError
from fastapi import FastAPI, UploadFile, File, HTTPException

from app.predictor import predict_disease


app = FastAPI(
    title="AgroConnect AI Crop Disease Detection",
    description="AI-powered crop disease prediction using TensorFlow.",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "AgroConnect AI Crop Disease Detection Service",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "Healthy",
        "service": "Crop Disease Detection",
        "model": "Fine-tuned MobileNetV2"
    }


@app.post("/predict")
async def predict_crop_disease(
    file: UploadFile = File(...)
):
    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are supported."
        )

    image_data = await file.read()

    if len(image_data) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 10 MB."
        )

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    try:
        image_file = BytesIO(image_data)

        with Image.open(image_file) as uploaded_image:
            uploaded_image.load()
            result = predict_disease(uploaded_image)

        return {
            "success": True,
            "filename": file.filename,
            "prediction": result,
            "message": "Crop disease prediction completed."
        }

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid readable image."
        )

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to process image: {str(error)}"
        )

    finally:
        await file.close()
