# Pestora — Rice Pest Detection Application

## Project

Pestora is a Smart Agriculture Assistant designed to detect rice pests from crop images using a trained deep learning model.

This application contains the local inference backend and frontend prototype for the Rice Pest Detection module.

---

## Current Model

Model:

`pestora_rice_mobilenetv2_controlled_best.keras`

Architecture:

MobileNetV2-based controlled rice pest classification model

Input:

`224 × 224 × 3`

Output:

`12 classes`

Decision threshold:

`0.104785`

---

## Supported Rice Pest Classes

1. Rice leaf roller
2. Rice leaf caterpillar
3. Paddy stem maggot
4. Asiatic rice borer
5. Yellow rice borer
6. Rice gall midge
7. Brown plant hopper
8. Rice stem fly
9. Rice water weevil
10. Rice leaf hopper
11. Rice shell pest
12. Thrips

---

## Application Structure

```text
Application/
│
├── backend/
│   └── app.py
│
├── frontend/
│   ├── templates/
│   │   └── index.html
│   │
│   └── static/
│       ├── css/
│       ├── js/
│       └── images/
│
├── model/
│   └── pestora_rice_mobilenetv2_controlled_best.keras
│
├── requirements.txt
├── PROJECT_SPECIFICATION.md
└── README.md
