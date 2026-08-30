# Pestora — Project Specification

## 1. Project Identity

**Project Name:** Pestora

**Project Type:** AI-Powered Smart Agriculture Assistant

**Current Model Scope:** Rice Pest Detection

**Model Version:** Rice Pest Model v2

---

## 2. Current Rice Pest Model

**Model:** Pestora_Rice_MobileNetV2_Controlled

**Architecture:** MobileNetV2

**Input Size:** 224 × 224 RGB

**Number of Classes:** 12

**Confidence-Aware Decision Threshold:** 0.104785

---

## 3. Rice Pest Classes

| Class ID | Pest |
|---:|---|
| 0 | Rice leaf roller |
| 1 | Rice leaf caterpillar |
| 2 | Paddy stem maggot |
| 3 | Asiatic rice borer |
| 4 | Yellow rice borer |
| 5 | Rice gall midge |
| 6 | Brown plant hopper |
| 7 | Rice stem fly |
| 8 | Rice water weevil |
| 9 | Rice leaf hopper |
| 10 | Rice shell pest |
| 11 | Thrips |

---

## 4. Confidence-Aware Prediction

The system does not blindly return a pest prediction.

The decision layer uses the model confidence to determine whether a prediction should be presented as accepted or abstained.

### Decision Rule

- ACCEPT when confidence >= 0.104785
- ABSTAIN when confidence < 0.104785

When the system abstains, the application should clearly communicate that the prediction is uncertain rather than presenting it as a reliable diagnosis.

---

## 5. Current Validated Model Results

Test samples: 779

Overall test accuracy: 24.90%

Mean confidence: 0.1036

Accepted predictions: 195

Abstained predictions: 584

Coverage: 25.03%

Accepted accuracy: 33.33%

---

## 6. Existing Backend Capability

The current inference implementation has been validated with Flask.

### Existing API Endpoints

GET `/health`

POST `/predict`

### Existing Prediction Capabilities

- Image upload
- RGB conversion
- Image resizing
- Image normalization
- Model inference
- Pest classification
- Confidence extraction
- Top-3 predictions
- Confidence-aware decision
- ACCEPT / ABSTAIN logic
- JSON response
- Error handling

---

## 7. Application Goal

Build the user-facing Pestora application around the validated rice pest inference pipeline.

The application should provide a simple and professional interface through which a user can:

1. Upload or provide a rice pest image.
2. Submit the image for analysis.
3. Receive the model prediction.
4. View prediction confidence.
5. View the confidence-aware decision.
6. View Top-3 predictions.
7. Clearly understand when the system abstains because confidence is low.

---

## 8. Important Development Constraint

The existing trained model must not be retrained, modified, or replaced during application development.

The validated inference pipeline and confidence-aware decision logic must be preserved.

Application development should focus on integrating the existing model and inference system into the final Pestora user experience.
