from tensorflow.keras.models import load_model

def load_cnn_model(model_path: str):
    model = load_model(model_path)
    return model
