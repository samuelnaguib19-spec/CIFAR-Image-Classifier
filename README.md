# CIFAR-10 CNN Classifier — Fullstack Demo

**Author:** S. Naguib 
**Course/Project:** ITI Project No.2  
**Date:** 2025-10-23

---

## Project Overview
This project builds and deploys a Convolutional Neural Network (CNN) to classify images from the CIFAR dataset (CIFAR-10). It includes:

- Data exploration and preprocessing (Jupyter notebook)
- Model development and training with TensorFlow/Keras
- FastAPI backend to serve the trained model
- Responsive frontend (HTML/CSS/JavaScript) with webcam support, drag-and-drop upload, prediction history, and dark mode
- Deployment options via Docker and cloud platforms

---

## Why CIFAR-10?
CIFAR-10 is a well-known, real-world image dataset (60k 32×32 color images, 10 classes). It is compact (good for demos), balanced across classes, and widely used for benchmarking CNNs.

---

## Repository Structure
CIFAR/
├── backend/
│ ├── main.py
│ ├── model_loader.py
│ ├── preprocessing.py
│ └── requirements.txt
├── frontend/
│ ├── index.html
│ ├── style.css
│ └── script.js
├── model/
│ └── best_model.h5
├── notebooks/
│ ├── 01_data_exploration.ipynb
│ └── 02_model_training.ipynb
├── docker-compose.yml
├── nginx/
│ └── nginx.conf
└── README.md


---

## Model Architecture (summary)
- Input: 32×32×3 images (normalized to [0,1])
- Convolution blocks with `Conv2D` → `BatchNormalization` → `ReLU`
- MaxPooling for downsampling
- Residual blocks (ResNet-style) included
- Dropout layers for regularization
- `GlobalAveragePooling2D` preceding dense head
- Fully connected head with `softmax` output (10 classes)

(Full model code in `02_model_training.ipynb`.)

---

## Training Results
- Training logs, accuracy & loss plots, saved best model (`best_model.h5`), classification report, and confusion matrix are produced by `02_model_training.ipynb`.
- Files saved to `model/` when training is completed:
  - `best_model.h5`
  - `training_history.json`


> See the notebook for exact metrics and visualizations. Include screenshots or embed images here in the README when you export final report.

---

## Setup & Installation (Local)

### Prerequisites
- Python 3.9 / 3.10
- Docker & Docker Compose (optional for local container)
- Git

### 1) Clone repo
```bash
git clone <your-repo-url>
cd <repo-root>

2) Create virtual environment (non-Docker)
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r backend/requirements.txt

3) Place the trained model

Put your trained model best_model.h5 into model/ folder.

4) Run backend (dev)
cd project_root
uvicorn backend.main:app --reload
# Open http://127.0.0.1:8000/docs

5) Serve frontend (optional)
cd frontend
python -m http.server 8001
# Open http://127.0.0.1:8001

6) Docker-compose (local fullstack)

Make sure model/best_model.h5 exists, then:

docker compose up --build
# frontend -> http://localhost:8001
# backend -> http://localhost:8000


API Documentation
Health check

GET /health

Response:

{ "status": "healthy", "model_loaded": true }

Prediction

POST /predict (multipart/form-data)

field name: file (image/jpeg or image/png)

Response:

{
  "class": "cat",
  "confidence": 0.95,
  "predictions": {
    "airplane": 0.01,
    "automobile": 0.02,
    "bird": 0.02,
    "cat": 0.95,
    ...
  }
}


Use /docs (Swagger UI) for interactive testing.



Challenges & Solutions

Large model size: store model in cloud storage or mount volume in production rather than committing to repo.

TensorFlow in containers: TF wheel is large; use CPU-optimized images or rely on cloud platform build caches.

CORS: allow only trusted origins in production; for local dev allow_origins=["*"] used.

Future improvements

Add authentication (API key) and rate-limiting middleware.

Use a lighter model (MobileNet/EfficientNet) for faster inference.

Batch prediction endpoint and database logging for analytics.

CI/CD pipeline and a production-ready Nginx / Gunicorn + Uvicorn setup.