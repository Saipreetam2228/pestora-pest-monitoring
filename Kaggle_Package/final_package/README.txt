============================================================
Pestora — Rice Pest Model v2
Final Application Package
============================================================

PROJECT
-------
Project       : Pestora
Version       : Rice Pest Model v2

MODEL
-----
Model         : Pestora_Rice_MobileNetV2_Controlled
Input size    : 224 × 224
Classes       : 12

CONFIDENCE-AWARE DECISION
-------------------------
Threshold     : 0.104785

Decision rule:

ACCEPT  when confidence >= 0.104785
ABSTAIN when confidence <  0.104785

APPLICATION
-----------
Framework     : Flask

Web interface :
web_app/templates/index.html

API endpoints:

GET  /health
POST /predict

VALIDATION
----------
✓ Controlled model verified
✓ Web application verified
✓ HTML interface verified
✓ API integration verified
✓ Real rice pest image tested
✓ /health endpoint tested
✓ /predict endpoint tested
✓ JSON response validated
✓ Top-3 predictions validated
✓ Confidence validated
✓ ACCEPT / ABSTAIN logic validated
✓ End-to-end validation completed

IMPORTANT
---------
✓ No model retraining performed
✓ No model modification performed
✓ Controlled model preserved
✓ Validated decision threshold reused

PACKAGE STRUCTURE
-----------------
models/
    Final controlled Keras model

web_app/
    app.py
    templates/index.html

results/
    Evaluation and validation results

config/
    Project and inference configurations

plots/
    Diagnostic plots

pestora_rice_final_manifest.json
    Complete package manifest

============================================================
Pestora Final Package
============================================================