
import json
import pickle
from pathlib import Path

import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    classification_report,
    make_scorer
)
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier


BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "Placement_Data_Full_Class.csv"
MODEL_DIR = BASE_DIR / "model"

MODEL_DIR.mkdir(exist_ok=True)

df = pd.read_csv(DATA_PATH)

print("Dataset shape:", df.shape)
print("\nPlacement distribution:")
print(df["status"].value_counts())

X = df.drop(
    columns=[
        "sl_no",
        "status",
        "salary",
        "specialisation",
        "mba_p"
    ]
)

y = df["status"]

categorical_features = X.select_dtypes(include=["object"]).columns.tolist()
numerical_features = X.select_dtypes(include=["int64", "float64"]).columns.tolist()

preprocessor = ColumnTransformer(
    transformers=[
        ("num", StandardScaler(), numerical_features),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
    ]
)

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

models = {
    "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
    "Decision Tree": DecisionTreeClassifier(random_state=42),
    "Random Forest": RandomForestClassifier(
        n_estimators=200,
        random_state=42
    ),
    "Gradient Boosting": GradientBoostingClassifier(random_state=42),
    "SVM": SVC(probability=True, random_state=42),
    "K-Nearest Neighbors": KNeighborsClassifier()
}

scorer = make_scorer(f1_score, pos_label="Placed")
cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)

results = []
trained_models = {}

print("\nComparing models using 3-fold cross-validation...")

for name, classifier in models.items():
    pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", classifier)
    ])

    scores = cross_val_score(
        pipeline,
        X_train,
        y_train,
        cv=cv,
        scoring=scorer
    )

    pipeline.fit(X_train, y_train)
    trained_models[name] = pipeline

    results.append({
        "model": name,
        "cv_f1": float(scores.mean())
    })

    print(f"{name}: CV F1 = {scores.mean():.4f}")

results_df = pd.DataFrame(results).sort_values(
    "cv_f1",
    ascending=False
)

best_model_name = results_df.iloc[0]["model"]
best_model = trained_models[best_model_name]

y_pred = best_model.predict(X_test)
probabilities = best_model.predict_proba(X_test)

classes = list(best_model.named_steps["classifier"].classes_)
placed_index = classes.index("Placed")

probability_placed = probabilities[:, placed_index]

metrics = {
    "accuracy": float(accuracy_score(y_test, y_pred)),
    "precision": float(
        precision_score(y_test, y_pred, pos_label="Placed")
    ),
    "recall": float(
        recall_score(y_test, y_pred, pos_label="Placed")
    ),
    "f1_score": float(
        f1_score(y_test, y_pred, pos_label="Placed")
    ),
    "roc_auc": float(
        roc_auc_score(
            (y_test == "Placed").astype(int),
            probability_placed
        )
    )
}

print("\nBest model:", best_model_name)
print("\nTest set performance:")

for metric, value in metrics.items():
    print(f"{metric}: {value:.4f}")

print("\nClassification report:")
print(classification_report(y_test, y_pred))

model_path = MODEL_DIR / "student_placement_predictor.pkl"
features_path = MODEL_DIR / "model_features.json"
report_path = MODEL_DIR / "project_report.json"

with open(model_path, "wb") as file:
    pickle.dump(best_model, file)

feature_info = {
    "numerical_features": numerical_features,
    "categorical_features": categorical_features,
    "all_features": X.columns.tolist(),
    "target_column": "status",
    "classes": classes,
    "positive_class": "Placed"
}

with open(features_path, "w") as file:
    json.dump(feature_info, file, indent=4)

report = {
    "project_name": "AI-Based Student Placement Predictor",
    "total_students": int(len(df)),
    "placed_students": int((df["status"] == "Placed").sum()),
    "not_placed_students": int((df["status"] == "Not Placed").sum()),
    "placement_rate": float((df["status"] == "Placed").mean() * 100),
    "features_count": len(X.columns),
    "features": X.columns.tolist(),
    "best_model": best_model_name,
    "cross_validation_f1": float(results_df.iloc[0]["cv_f1"]),
    "test_metrics": metrics
}

with open(report_path, "w") as file:
    json.dump(report, file, indent=4)

print("\nModel saved:", model_path)
print("Feature information saved:", features_path)
print("Project report saved:", report_path)
print("\nFeatures used:", X.columns.tolist())
print("\nFeature count:", len(X.columns))
print("\nTraining completed successfully.")
