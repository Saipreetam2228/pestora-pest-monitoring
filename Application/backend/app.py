
import os
import json
import tensorflow as tf
import numpy as np

from flask import Flask, render_template, request, jsonify
from PIL import Image

# Local Pestora application root
APPLICATION_DIR = os.path.dirname(
    os.path.dirname(
        os.path.abspath(__file__)
    )
)

MODEL_PATH = os.path.join(
    APPLICATION_DIR,
    "model",
    "pestora_rice_mobilenetv2_controlled_best.keras"
)

IMAGE_SIZE = (224, 224)
DECISION_THRESHOLD = 0.104785

CLASS_NAMES = [
    "Rice leaf roller",
    "Rice leaf caterpillar",
    "Paddy stem maggot",
    "Asiatic rice borer",
    "Yellow rice borer",
    "Rice gall midge",
    "Brown plant hopper",
    "Rice stem fly",
    "Rice water weevil",
    "Rice leaf hopper",
    "Rice shell pest",
    "Thrips"
]

app = Flask(
    __name__,
    template_folder="../frontend/templates",
    static_folder="../frontend/static"
) 

model = tf.keras.models.load_model(MODEL_PATH)


def predict_pest(image):

    image = image.convert("RGB")
    image = image.resize(IMAGE_SIZE)

    image_array = np.asarray(
        image,
        dtype=np.float32
    ) / 255.0

    image_array = np.expand_dims(
        image_array,
        axis=0
    )

    probabilities = model.predict(
        image_array,
        verbose=0
    )[0]

    predicted_class_id = int(
        np.argmax(probabilities)
    )

    confidence = float(
        probabilities[predicted_class_id]
    )

    top_indices = np.argsort(
        probabilities
    )[::-1][:3]

    top_3 = []

    for rank, class_id in enumerate(
        top_indices,
        start=1
    ):
        class_id = int(class_id)

        top_3.append({
            "rank": rank,
            "class_id": class_id,
            "pest_name": CLASS_NAMES[class_id],
            "confidence": float(
                probabilities[class_id]
            )
        })

    if confidence >= DECISION_THRESHOLD:
        decision = "ACCEPT"
    else:
        decision = "ABSTAIN"

    return {
        "predicted_class_id": predicted_class_id,
        "predicted_pest": CLASS_NAMES[predicted_class_id],
        "confidence": confidence,
        "decision": decision,
        "decision_threshold": DECISION_THRESHOLD,
        "top_3_predictions": top_3
    }


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/health", methods=["GET"])
def health():

    return jsonify({
        "status": "healthy",
        "project": "Pestora",
        "version": "Rice Pest Model v2",
        "model": "Pestora_Rice_MobileNetV2_Controlled",
        "classes": len(CLASS_NAMES),
        "decision_threshold": DECISION_THRESHOLD
    })


@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({
            "error": "No image uploaded"
        }), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({
            "error": "No image selected"
        }), 400

    try:

        image = Image.open(file.stream)

        result = predict_pest(image)

        return jsonify({
            "success": True,
            "result": result
        })

    except Exception as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 500


if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
