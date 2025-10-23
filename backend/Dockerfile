# backend/Dockerfile
FROM python:3.10-slim

# system deps for pillow / tensorflow (minimal). On CPU-only images, TF wheel is heavy — consider using smaller base or use tensorflow-cpu.
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# copy requirements and install first (layer caching)
COPY backend/requirements.txt /app/requirements.txt
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --upgrade pip
RUN pip install -r /app/requirements.txt

# copy backend code
COPY backend /app/backend

# copy model folder
COPY model /app/model

# Expose port
EXPOSE 8000

# Use uvicorn to run the FastAPI app
ENV HOST 0.0.0.0
ENV PORT 8000
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
