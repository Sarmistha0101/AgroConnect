
from io import BytesIO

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
        "service": "Crop Disease Detection"
    }


@app.post("/predict")
async def predict_crop_disease(
    file: UploadFile = File(...)
):
    # Accept only supported image formats.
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

    # Read uploaded image.
    image_data = await file.read()

    # Limit image size to 10 MB.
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

        result = predict_disease(image_file)

        return {
            "success": True,
            "filename": file.filename,
            "prediction": result,
            "message": "Crop disease prediction completed."
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to process image: {str(error)}"
        )

    finally:
        await file.close()
