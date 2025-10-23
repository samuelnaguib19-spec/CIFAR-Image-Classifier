from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
from tensorflow.keras.models import load_model
from PIL import Image
import io
from backend.preprocessing import preprocess_image
from backend.model_loader import load_cnn_model


app = FastAPI(title="CIFAR CNN Classifier API")

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = "model/best_model.h5"
model = None
class_names = ["airplane","automobile","bird","cat","deer","dog","frog","horse","ship","truck"]

@app.on_event("startup")
def load_model_on_startup():
    global model
    model = load_cnn_model(MODEL_PATH)

@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        image_array = preprocess_image(file.file)
        preds = model.predict(image_array)[0]
        predicted_class = class_names[np.argmax(preds)]
        confidence = float(np.max(preds))
        predictions = {class_names[i]: float(preds[i]) for i in range(len(class_names))}
        return {"class": predicted_class, "confidence": confidence, "predictions": predictions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
