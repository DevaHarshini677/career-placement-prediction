
import json
import os
import pickle
from pathlib import Path
from datetime import datetime, timezone

import pandas as pd
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient, DESCENDING
from pymongo.errors import PyMongoError, DuplicateKeyError
from bson import ObjectId


BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"

load_dotenv(BASE_DIR / ".env", override=True)

MODEL_PATH = MODEL_DIR / "student_placement_predictor.pkl"
FEATURE_PATH = MODEL_DIR / "model_features.json"
REPORT_PATH = MODEL_DIR / "project_report.json"

with open(MODEL_PATH, "rb") as file:
    model = pickle.load(file)

with open(FEATURE_PATH, "r", encoding="utf-8") as file:
    feature_info = json.load(file)

with open(REPORT_PATH, "r", encoding="utf-8") as file:
    project_report = json.load(file)


FEATURES = feature_info["all_features"]

NUMERIC_FIELDS = [
    "ssc_p",
    "hsc_p",
    "degree_p",
    "etest_p"
]

ALLOWED_VALUES = {
    "gender": ["M", "F"],
    "hsc_s": ["Commerce", "Science", "Arts"],
    "degree_t": ["Sci&Tech", "Comm&Mgmt", "Others"],
    "workex": ["Yes", "No"]
}

BOARD_OPTIONS = [
    "Central Board",
    "State Board",
    "Others"
]

BOARD_MAPPING = {
    "Central Board": "Central",
    "State Board": "Others",
    "Others": "Others"
}

HIGHER_EDUCATION_OPTIONS = [
    "No higher studies",
    "M.Tech",
    "M.E.",
    "M.Sc",
    "MCA",
    "MBA",
    "M.Com",
    "MA",
    "MS",
    "PG Diploma",
    "Ph.D.",
    "Other"
]


app = Flask(__name__)
CORS(app)


mongo_client = None
mongo_database = None


def get_database():
    global mongo_client, mongo_database

    if mongo_database is not None:
        return mongo_database

    mongodb_uri = os.getenv("MONGODB_URI")
    database_name = os.getenv(
        "MONGODB_DATABASE",
        "placement_prediction"
    )

    if not mongodb_uri:
        raise RuntimeError(
            "MONGODB_URI is missing from the backend environment."
        )

    mongo_client = MongoClient(
        mongodb_uri,
        serverSelectionTimeoutMS=10000,
        connectTimeoutMS=10000,
        socketTimeoutMS=20000
    )

    mongo_database = mongo_client[database_name]

    mongo_database.students.create_index(
        [("email", 1)],
        unique=True,
        partialFilterExpression={
            "email": {"$type": "string"}
        },
        name="unique_student_email"
    )

    mongo_database.predictions.create_index(
        [
            ("student_id", 1),
            ("created_at", DESCENDING),
            ("_id", DESCENDING)
        ],
        name="student_prediction_history"
    )

    return mongo_database


def validate_board(value, field_name):
    if not isinstance(value, str) or value not in BOARD_OPTIONS:
        raise ValueError(
            f"Invalid {field_name}. Allowed values: "
            + ", ".join(BOARD_OPTIONS)
        )

    return value


def validate_student(data):
    if not isinstance(data, dict):
        raise ValueError("Student data must be a JSON object.")

    required_fields = [
        field for field in FEATURES
        if field not in ["ssc_b", "hsc_b"]
    ]

    required_fields.extend([
        "school_board",
        "intermediate_board"
    ])

    missing = [
        field for field in required_fields
        if field not in data or data[field] in (None, "")
    ]

    if missing:
        raise ValueError(
            "Missing fields: " + ", ".join(missing)
        )

    school_board = validate_board(
        data["school_board"],
        "school_board"
    )

    intermediate_board = validate_board(
        data["intermediate_board"],
        "intermediate_board"
    )

    student = {}

    for field in NUMERIC_FIELDS:
        value = data[field]

        if isinstance(value, bool):
            raise ValueError(f"{field} must be a number.")

        try:
            value = float(value)
        except (TypeError, ValueError):
            raise ValueError(f"{field} must be a number.")

        if not 0 <= value <= 100:
            raise ValueError(
                f"{field} must be between 0 and 100."
            )

        student[field] = value

    for field, allowed in ALLOWED_VALUES.items():
        value = data[field]

        if not isinstance(value, str) or value not in allowed:
            raise ValueError(
                f"Invalid {field}. Allowed values: "
                + ", ".join(allowed)
            )

        student[field] = value

    student["ssc_b"] = BOARD_MAPPING[school_board]
    student["hsc_b"] = BOARD_MAPPING[intermediate_board]

    return {
        field: student[field]
        for field in FEATURES
    }


def validate_additional_details(data):
    degree_name = data.get("degree_name") or None

    degree_specialization = (
        data.get("degree_specialization") or None
    )

    higher_education = (
        data.get("higher_education")
        or "No higher studies"
    )

    higher_education_specialization = (
        data.get("higher_education_specialization")
        or None
    )

    if degree_name is not None:
        if not isinstance(degree_name, str):
            raise ValueError("Degree name must be text.")

        degree_name = degree_name.strip() or None

    if degree_specialization is not None:
        if not isinstance(degree_specialization, str):
            raise ValueError(
                "Degree specialization must be text."
            )

        degree_specialization = (
            degree_specialization.strip() or None
        )

    if not isinstance(higher_education, str):
        raise ValueError("Higher education must be text.")

    higher_education = higher_education.strip()

    if higher_education not in HIGHER_EDUCATION_OPTIONS:
        raise ValueError(
            "Invalid higher education option."
        )

    if higher_education == "No higher studies":
        higher_education_specialization = None

    elif higher_education_specialization is not None:
        if not isinstance(
            higher_education_specialization,
            str
        ):
            raise ValueError(
                "Higher education specialization must be text."
            )

        higher_education_specialization = (
            higher_education_specialization.strip() or None
        )

    return {
        "degree_name": degree_name,
        "degree_specialization": degree_specialization,
        "higher_education": higher_education,
        "higher_education_specialization":
            higher_education_specialization
    }


def predict_student(student):
    input_df = pd.DataFrame(
        [[student[field] for field in FEATURES]],
        columns=FEATURES
    )

    prediction = model.predict(input_df)[0]

    probabilities = model.predict_proba(input_df)[0]

    classifier = model.named_steps["classifier"]

    classes = list(classifier.classes_)

    placed_index = classes.index("Placed")
    not_placed_index = classes.index("Not Placed")

    probability_placed = float(
        probabilities[placed_index]
    )

    probability_not_placed = float(
        probabilities[not_placed_index]
    )

    return {
        "prediction": str(prediction),
        "probability_placed": round(
            probability_placed, 4
        ),
        "probability_not_placed": round(
            probability_not_placed, 4
        ),
        "placement_probability_percent": round(
            probability_placed * 100, 2
        )
    }


def save_prediction(
    student_data,
    prediction_result,
    request_data
):
    database = get_database()

    additional_details = validate_additional_details(
        request_data
    )

    email = (
        request_data.get("email") or ""
    ).strip()

    full_name = (
        request_data.get("full_name") or ""
    ).strip() or None

    student_document = {
        "full_name": full_name,
        "email": email or None,
        **student_data,
        "school_board": request_data["school_board"],
        "intermediate_board":
            request_data["intermediate_board"],
        "specialisation": None,
        "mba_p": None,
        **additional_details
    }

    if email:
        existing_student = database.students.find_one(
            {"email": email},
            {"_id": 1}
        )

        if existing_student:
            student_object_id = existing_student["_id"]

            database.students.update_one(
                {"_id": student_object_id},
                {"$set": student_document}
            )

        else:
            try:
                result = database.students.insert_one(
                    student_document
                )

                student_object_id = result.inserted_id

            except DuplicateKeyError:
                existing_student = database.students.find_one(
                    {"email": email},
                    {"_id": 1}
                )

                if not existing_student:
                    raise

                student_object_id = existing_student["_id"]

                database.students.update_one(
                    {"_id": student_object_id},
                    {"$set": student_document}
                )

    else:
        result = database.students.insert_one(
            student_document
        )

        student_object_id = result.inserted_id

    prediction_document = {
        "student_id": student_object_id,
        "placement_probability":
            prediction_result["placement_probability_percent"],
        "prediction_result":
            prediction_result["prediction"],
        "created_at": datetime.now(timezone.utc)
    }

    prediction_result_db = (
        database.predictions.insert_one(
            prediction_document
        )
    )

    return (
        str(student_object_id),
        str(prediction_result_db.inserted_id)
    )


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Student Placement Prediction API",
        "status": "running"
    })


@app.route("/health", methods=["GET"])
def health():
    database_status = "connected"

    try:
        database = get_database()
        database.command("ping")

    except Exception as error:
        database_status = "disconnected"

        app.logger.exception(
            "DATABASE HEALTH CHECK ERROR: %s",
            error
        )

    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None,
        "database": database_status
    })


@app.route("/model-info", methods=["GET"])
def model_info():
    return jsonify(project_report)


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(silent=True)

    if data is None:
        return jsonify({
            "error": "A valid JSON request body is required."
        }), 400

    try:
        student = validate_student(data)

        validate_additional_details(data)

        prediction_result = predict_student(student)

        student_id, prediction_id = save_prediction(
            student,
            prediction_result,
            data
        )

        response = {
            **prediction_result,
            "student_id": student_id,
            "prediction_id": prediction_id,
            "saved_to_database": True
        }

        return jsonify(response)

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    except PyMongoError as error:
        app.logger.exception("DATABASE ERROR")

        return jsonify({
            "error": "Database error: " + str(error)
        }), 500

    except Exception as error:
        app.logger.exception("PREDICTION ERROR")

        return jsonify({
            "error": "Prediction failed: " + str(error)
        }), 500


@app.route("/prediction-history", methods=["POST"])
def prediction_history():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "A valid JSON request body is required."
        }), 400

    email = (
        data.get("email") or ""
    ).strip()

    if not email:
        return jsonify({
            "error": "Email address is required."
        }), 400

    try:
        database = get_database()

        student = database.students.find_one(
            {"email": email},
            {"_id": 1}
        )

        if not student:
            return jsonify({
                "error": "No student record found for this email."
            }), 404

        student_object_id = student["_id"]

        records = list(
            database.predictions.find(
                {"student_id": student_object_id}
            )
            .sort([
                ("created_at", DESCENDING),
                ("_id", DESCENDING)
            ])
            .limit(100)
        )

        predictions = []

        for record in records:
            created_at = record.get("created_at")

            if created_at and created_at.tzinfo is None:
                created_at = created_at.replace(
                    tzinfo=timezone.utc
                )

            predictions.append({
                "prediction_id": str(record["_id"]),
                "placement_probability": float(
                    record["placement_probability"]
                ),
                "prediction_result":
                    record["prediction_result"],
                "created_at": (
                    created_at.isoformat()
                    if created_at else None
                )
            })

        return jsonify({
            "student_id": str(student_object_id),
            "total_records": len(predictions),
            "predictions": predictions
        })

    except PyMongoError as error:
        app.logger.exception(
            "PREDICTION HISTORY DATABASE ERROR"
        )

        return jsonify({
            "error": "Database error: " + str(error)
        }), 500

    except Exception as error:
        app.logger.exception(
            "PREDICTION HISTORY ERROR"
        )

        return jsonify({
            "error": "Unable to load prediction history: "
            + str(error)
        }), 500


@app.route("/predict-batch", methods=["POST"])
def predict_batch():
    data = request.get_json(silent=True)

    if (
        not isinstance(data, dict)
        or not isinstance(data.get("students"), list)
    ):
        return jsonify({
            "error": "Request must contain a students list."
        }), 400

    students = data["students"]

    if not students:
        return jsonify({
            "error": "Student list cannot be empty."
        }), 400

    if len(students) > 500:
        return jsonify({
            "error": "Maximum 500 students allowed per batch."
        }), 400

    results = []
    errors = []

    for index, student_data in enumerate(students):
        try:
            student = validate_student(student_data)

            result = predict_student(student)

            results.append({
                "index": index,
                **result
            })

        except ValueError as error:
            errors.append({
                "index": index,
                "error": str(error)
            })

        except Exception as error:
            errors.append({
                "index": index,
                "error": str(error)
            })

    return jsonify({
        "total_students": len(students),
        "successful_predictions": len(results),
        "failed_predictions": len(errors),
        "results": results,
        "errors": errors
    })


if __name__ == "__main__":
    app.run(
        debug=False,
        host="0.0.0.0",
        port=5000,
        use_reloader=False
    )if __name__ == "__main__":
    app.run(
        debug=False,
        host="0.0.0.0",
        port=5000,
        use_reloader=False
    )
