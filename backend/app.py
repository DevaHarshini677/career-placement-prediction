import json
import os
import pickle
from pathlib import Path

import mysql.connector
import pandas as pd
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS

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
NUMERIC_FIELDS = ["ssc_p", "hsc_p", "degree_p", "etest_p"]
ALLOWED_VALUES = {
    "gender": ["M", "F"],
    "hsc_s": ["Commerce", "Science", "Arts"],
    "degree_t": ["Sci&Tech", "Comm&Mgmt", "Others"],
    "workex": ["Yes", "No"]
}
BOARD_OPTIONS = ["Central Board", "State Board", "Others"]
BOARD_MAPPING = {"Central Board": "Central", "State Board": "Others", "Others": "Others"}
HIGHER_EDUCATION_OPTIONS = [
    "No higher studies", "M.Tech", "M.E.", "M.Sc", "MCA", "MBA", "M.Com",
    "MA", "MS", "PG Diploma", "Ph.D.", "Other"
]

app = Flask(__name__)
CORS(app)


def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("MYSQL_HOST", "localhost"),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv("MYSQL_DATABASE", "placement_prediction"),
        connection_timeout=5
    )


def validate_board(value, field_name):
    if not isinstance(value, str) or value not in BOARD_OPTIONS:
        raise ValueError(
            f"Invalid {field_name}. Allowed values: " + ", ".join(BOARD_OPTIONS)
        )
    return value


def validate_student(data):
    if not isinstance(data, dict):
        raise ValueError("Student data must be a JSON object.")

    required_fields = [field for field in FEATURES if field not in ["ssc_b", "hsc_b"]]
    required_fields.extend(["school_board", "intermediate_board"])
    missing = [field for field in required_fields if field not in data or data[field] in (None, "")]
    if missing:
        raise ValueError("Missing fields: " + ", ".join(missing))

    school_board = validate_board(data["school_board"], "school_board")
    intermediate_board = validate_board(data["intermediate_board"], "intermediate_board")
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
            raise ValueError(f"{field} must be between 0 and 100.")
        student[field] = value

    for field, allowed in ALLOWED_VALUES.items():
        value = data[field]
        if not isinstance(value, str) or value not in allowed:
            raise ValueError(f"Invalid {field}. Allowed values: " + ", ".join(allowed))
        student[field] = value

    student["ssc_b"] = BOARD_MAPPING[school_board]
    student["hsc_b"] = BOARD_MAPPING[intermediate_board]
    return {field: student[field] for field in FEATURES}


def validate_additional_details(data):
    degree_name = data.get("degree_name") or None
    degree_specialization = data.get("degree_specialization") or None
    higher_education = data.get("higher_education") or "No higher studies"
    higher_education_specialization = data.get("higher_education_specialization") or None

    if degree_name is not None:
        if not isinstance(degree_name, str):
            raise ValueError("Degree name must be text.")
        degree_name = degree_name.strip() or None
    if degree_specialization is not None:
        if not isinstance(degree_specialization, str):
            raise ValueError("Degree specialization must be text.")
        degree_specialization = degree_specialization.strip() or None
    if not isinstance(higher_education, str):
        raise ValueError("Higher education must be text.")
    higher_education = higher_education.strip()
    if higher_education not in HIGHER_EDUCATION_OPTIONS:
        raise ValueError("Invalid higher education option.")
    if higher_education == "No higher studies":
        higher_education_specialization = None
    elif higher_education_specialization is not None:
        if not isinstance(higher_education_specialization, str):
            raise ValueError("Higher education specialization must be text.")
        higher_education_specialization = higher_education_specialization.strip() or None

    return {
        "degree_name": degree_name,
        "degree_specialization": degree_specialization,
        "higher_education": higher_education,
        "higher_education_specialization": higher_education_specialization
    }


def predict_student(student):
    input_df = pd.DataFrame([[student[field] for field in FEATURES]], columns=FEATURES)
    prediction = model.predict(input_df)[0]
    probabilities = model.predict_proba(input_df)[0]
    classifier = model.named_steps["classifier"]
    classes = list(classifier.classes_)
    placed_index = classes.index("Placed")
    not_placed_index = classes.index("Not Placed")
    probability_placed = float(probabilities[placed_index])
    probability_not_placed = float(probabilities[not_placed_index])
    return {
        "prediction": str(prediction),
        "probability_placed": round(probability_placed, 4),
        "probability_not_placed": round(probability_not_placed, 4),
        "placement_probability_percent": round(probability_placed * 100, 2)
    }


def save_prediction(student_data, prediction_result, request_data):
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        additional_details = validate_additional_details(request_data)
        email = (request_data.get("email") or "").strip()
        student_values = (
            request_data.get("full_name") or None, email or None,
            student_data["gender"], student_data["ssc_p"], student_data["ssc_b"],
            request_data["school_board"], student_data["hsc_p"], student_data["hsc_b"],
            request_data["intermediate_board"], student_data["hsc_s"],
            student_data["degree_p"], student_data["degree_t"], student_data["workex"],
            student_data["etest_p"], None, None,
            additional_details["degree_name"], additional_details["degree_specialization"],
            additional_details["higher_education"], additional_details["higher_education_specialization"]
        )
        student_id = None

        if email:
            cursor.execute("SELECT student_id FROM students WHERE email = %s FOR UPDATE", (email,))
            existing_student = cursor.fetchone()
            if existing_student:
                student_id = existing_student[0]
                update_query = """UPDATE students SET
                    full_name=%s, gender=%s, ssc_p=%s, ssc_b=%s, school_board=%s,
                    hsc_p=%s, hsc_b=%s, intermediate_board=%s, hsc_s=%s,
                    degree_p=%s, degree_t=%s, workex=%s, etest_p=%s,
                    specialisation=%s, mba_p=%s, degree_name=%s,
                    degree_specialization=%s, higher_education=%s,
                    higher_education_specialization=%s WHERE student_id=%s"""
                update_values = student_values[:1] + student_values[2:] + (student_id,)
                cursor.execute(update_query, update_values)

        if student_id is None:
            student_query = """INSERT INTO students (
                full_name,email,gender,ssc_p,ssc_b,school_board,hsc_p,hsc_b,
                intermediate_board,hsc_s,degree_p,degree_t,workex,etest_p,
                specialisation,mba_p,degree_name,degree_specialization,
                higher_education,higher_education_specialization
            ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)"""
            cursor.execute(student_query, student_values)
            student_id = cursor.lastrowid

        cursor.execute(
            "INSERT INTO predictions (student_id, placement_probability, prediction_result) VALUES (%s,%s,%s)",
            (student_id, prediction_result["placement_probability_percent"], prediction_result["prediction"])
        )
        prediction_id = cursor.lastrowid
        connection.commit()
        return student_id, prediction_id
    except Exception:
        if connection and connection.is_connected():
            connection.rollback()
        raise
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Student Placement Prediction API", "status": "running"})


@app.route("/health", methods=["GET"])
def health():
    database_status = "connected"
    try:
        connection = get_db_connection()
        connection.ping(reconnect=False, attempts=1, delay=0)
        connection.close()
    except Exception as error:
        database_status = "disconnected"
        app.logger.exception("DATABASE HEALTH CHECK ERROR: %s", error)
    return jsonify({"status": "healthy", "model_loaded": model is not None, "database": database_status})


@app.route("/model-info", methods=["GET"])
def model_info():
    return jsonify(project_report)


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"error": "A valid JSON request body is required."}), 400

    try:
        student = validate_student(data)
        additional_details = validate_additional_details(data)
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
        return jsonify({"error": str(error)}), 400
    except mysql.connector.Error as error:
        app.logger.exception("DATABASE ERROR")
        return jsonify({"error": "Database error: " + str(error)}), 500
    except Exception as error:
        app.logger.exception("PREDICTION ERROR")
        return jsonify({"error": "Prediction failed: " + str(error)}), 500


@app.route("/prediction-history", methods=["POST"])
def prediction_history():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A valid JSON request body is required."}), 400

    email = (data.get("email") or "").strip()

    if not email:
        return jsonify({"error": "Email address is required."}), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT student_id FROM students WHERE email = %s LIMIT 1",
            (email,)
        )
        student = cursor.fetchone()

        if not student:
            return jsonify({"error": "No student record found for this email."}), 404

        student_id = student["student_id"]

        cursor.execute(
            """
            SELECT prediction_id, placement_probability,
                   prediction_result, created_at
            FROM predictions
            WHERE student_id = %s
            ORDER BY created_at DESC, prediction_id DESC
            LIMIT 100
            """,
            (student_id,)
        )

        records = cursor.fetchall()

        predictions = []
        for record in records:
            predictions.append({
                "prediction_id": record["prediction_id"],
                "placement_probability": float(record["placement_probability"]),
                "prediction_result": record["prediction_result"],
                "created_at": record["created_at"].isoformat()
                if record["created_at"] else None
            })

        return jsonify({
            "student_id": student_id,
            "total_records": len(predictions),
            "predictions": predictions
        })

    except mysql.connector.Error as error:
        app.logger.exception("PREDICTION HISTORY DATABASE ERROR")
        return jsonify({"error": "Database error: " + str(error)}), 500
    except Exception as error:
        app.logger.exception("PREDICTION HISTORY ERROR")
        return jsonify({"error": "Unable to load prediction history: " + str(error)}), 500
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.route("/predict-batch", methods=["POST"])
def predict_batch():
    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not isinstance(data.get("students"), list):
        return jsonify({"error": "Request must contain a students list."}), 400

    students = data["students"]

    if not students:
        return jsonify({"error": "Student list cannot be empty."}), 400

    if len(students) > 500:
        return jsonify({"error": "Maximum 500 students allowed per batch."}), 400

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
    app.run(debug=True, host="0.0.0.0", port=5000)