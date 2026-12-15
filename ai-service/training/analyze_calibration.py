
import json
import numpy as np
import pandas as pd
from pathlib import Path

report_dir = Path("evaluation_reports")

summary_path = report_dir / "evaluation_summary.json"
correct_path = report_dir / "classification_report.csv"
wrong_path = report_dir / "misclassified_predictions.csv"

with open(summary_path, "r", encoding="utf-8") as file:
    summary = json.load(file)

print("Evaluation summary:")
print(json.dumps(summary, indent=4))

print("\nLoading prediction reports...")

wrong = pd.read_csv(wrong_path)
correct = pd.read_csv(correct_path)

print("\nIncorrect predictions:", len(wrong))

print("\nClassification report columns:")
print(correct.columns.tolist())

print("\nCalibration analysis requires confidence values")
print("for BOTH correct and incorrect predictions.")

print("\nWe already have confidence values for incorrect")
print("predictions. Next we will extend evaluation to save")
print("confidence values for all test images.")
