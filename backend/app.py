import pickle
import json
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Load the trained model
with open('model/student_placement_predictor.pkl', 'rb') as f:
    model = pickle.load(f)

# Load feature information
with open('model/model_features.json', 'r') as f:
    feature_info = json.load(f)

# Load the original dataset for reference
# df = pd.read_excel('Placement_Data_Full_Class.xlsx')

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'status': 'success',
        'message': 'AI-Based Student Placement Predictor API',
        'endpoints': {
            '/predict': 'POST - Predict placement for a single student',
            '/predict-batch': 'POST - Predict for multiple students',
            '/model-info': 'GET - Get model information',
            '/health': 'GET - Health check'
        }
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'message': 'Server is running'})

@app.route('/model-info', methods=['GET'])
def model_info():
    """Get model information and dataset statistics"""
    info = {
        'model_type': str(type(model.named_steps['classifier']).__name__),
        'features': {
            'numerical': feature_info['numerical_features'],
            'categorical': feature_info['categorical_features'],
            'total': len(feature_info['all_features'])
        },
        'dataset_stats': {
            'total_students': 215,
            'placement_rate': '68.8%',
            'features_used': len(feature_info['all_features'])
        }
    }
    return jsonify(info)

@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict placement for a single student
    Expected JSON format:
    {
        "gender": "M",
        "ssc_p": 85.0,
        "ssc_b": "Central",
        "hsc_p": 78.0,
        "hsc_b": "Central",
        "hsc_s": "Science",
        "CGPA": 7.5,
        "degree_t": "Sci&Tech",
        "Internships": "Yes",
        "Skills": 80.0,
        "specialisation": "Mkt&Fin",
        "mba_p": 65.0
    }
    """
    try:
        # Get JSON data from request
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Create DataFrame from input
        student_df = pd.DataFrame([data])
        
        # Calculate derived features
        student_df['academic_index'] = (
            student_df['ssc_p'] * 0.2 +
            student_df['hsc_p'] * 0.2 +
            student_df['CGPA'] * 0.3 +
            student_df['mba_p'] * 0.3
        )
        
        student_df['overall_score'] = (
            student_df['academic_index'] * 0.7 +
            student_df['Skills'] * 0.3
        )
        
        student_df['has_internship'] = student_df['Internships'].apply(
            lambda x: 1 if x == 'Yes' else 0
        )
        
        student_df['is_male'] = student_df['gender'].apply(
            lambda x: 1 if x == 'M' else 0
        )
        
        student_df['ssc_board_central'] = student_df['ssc_b'].apply(
            lambda x: 1 if x == 'Central' else 0
        )
        
        student_df['hsc_board_central'] = student_df['hsc_b'].apply(
            lambda x: 1 if x == 'Central' else 0
        )
        
        # Ensure all required columns are present
        required_cols = feature_info['all_features']
        for col in required_cols:
            if col not in student_df.columns:
                student_df[col] = 0
        
        # Reorder columns
        student_df = student_df[required_cols]
        
        # Make prediction
        prediction = model.predict(student_df)[0]
        probabilities = model.predict_proba(student_df)[0]
        
        # Get probability for the predicted class
        prob_placed = probabilities[1] if prediction == 'Placed' else probabilities[0]
        
        # Generate recommendation
        if prediction == 'Placed':
            recommendation = "High chance of placement! Focus on interview preparation and soft skills."
            confidence_level = "High" if prob_placed > 0.8 else "Medium"
        else:
            recommendation = "Consider improving skills, CGPA, or gaining internship experience."
            # Check specific areas for improvement
            if data.get('CGPA', 0) < 7:
                recommendation += " Focus on improving CGPA."
            if data.get('Skills', 0) < 70:
                recommendation += " Work on technical skills."
            if data.get('Internships') == 'No':
                recommendation += " Get internship experience."
            confidence_level = "Medium" if prob_placed > 0.4 else "Low"
        
        # Prepare response
        response = {
            'status': 'success',
            'prediction': prediction,
            'probability': float(prob_placed),
            'confidence': f"{prob_placed*100:.1f}%",
            'confidence_level': confidence_level,
            'recommendation': recommendation,
            'input_summary': {
                'CGPA': data.get('CGPA'),
                'MBA_Percentage': data.get('mba_p'),
                'Skills': data.get('Skills'),
                'Internship': data.get('Internships'),
                'Specialization': data.get('specialisation')
            }
        }
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/predict-batch', methods=['POST'])
def predict_batch():
    """
    Predict placement for multiple students
    Expected JSON format: array of student objects
    """
    try:
        data = request.get_json()
        
        if not data or not isinstance(data, list):
            return jsonify({'error': 'Expected array of student data'}), 400
        
        results = []
        for i, student in enumerate(data):
            # Create temporary request for each student
            from flask import Request
            temp_req = type('obj', (object,), {'get_json': lambda: student})
            
            # Use the same logic as single prediction
            # For simplicity, we'll reuse the prediction function
            # In production, you'd want to batch process efficiently
            
            # Create DataFrame
            student_df = pd.DataFrame([student])
            
            # Calculate features (same as above)
            student_df['academic_index'] = (
                student_df['ssc_p'] * 0.2 +
                student_df['hsc_p'] * 0.2 +
                student_df['CGPA'] * 0.3 +
                student_df['mba_p'] * 0.3
            )
            
            student_df['overall_score'] = (
                student_df['academic_index'] * 0.7 +
                student_df['Skills'] * 0.3
            )
            
            student_df['has_internship'] = student_df['Internships'].apply(
                lambda x: 1 if x == 'Yes' else 0
            )
            
            student_df['is_male'] = student_df['gender'].apply(
                lambda x: 1 if x == 'M' else 0
            )
            
            student_df['ssc_board_central'] = student_df['ssc_b'].apply(
                lambda x: 1 if x == 'Central' else 0
            )
            
            student_df['hsc_board_central'] = student_df['hsc_b'].apply(
                lambda x: 1 if x == 'Central' else 0
            )
            
            # Ensure all required columns
            for col in feature_info['all_features']:
                if col not in student_df.columns:
                    student_df[col] = 0
            
            student_df = student_df[feature_info['all_features']]
            
            # Predict
            prediction = model.predict(student_df)[0]
            probabilities = model.predict_proba(student_df)[0]
            
            results.append({
                'student_id': i + 1,
                'prediction': prediction,
                'probability_placed': float(probabilities[1]),
                'probability_not_placed': float(probabilities[0]),
                'input': student
            })
        
        # Calculate batch statistics
        placed_count = sum(1 for r in results if r['prediction'] == 'Placed')
        
        response = {
            'status': 'success',
            'total_students': len(results),
            'predicted_placed': placed_count,
            'predicted_not_placed': len(results) - placed_count,
            'placement_rate': f"{(placed_count/len(results))*100:.1f}%",
            'results': results
        }
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/analyze-features', methods=['POST'])
def analyze_features():
    """Analyze which features most influenced the prediction"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Get feature importance if available (for tree-based models)
        # For SVM, we'll use a simplified approach
        
        # Identify key features that influence placement
        key_features = []
        
        if data.get('CGPA', 0) >= 7.5:
            key_features.append({'feature': 'CGPA', 'impact': 'positive', 'value': data['CGPA']})
        elif data.get('CGPA', 0) < 6:
            key_features.append({'feature': 'CGPA', 'impact': 'negative', 'value': data['CGPA']})
        
        if data.get('Skills', 0) >= 80:
            key_features.append({'feature': 'Skills', 'impact': 'positive', 'value': data['Skills']})
        elif data.get('Skills', 0) < 60:
            key_features.append({'feature': 'Skills', 'impact': 'negative', 'value': data['Skills']})
        
        if data.get('Internships') == 'Yes':
            key_features.append({'feature': 'Internship', 'impact': 'positive', 'value': 'Yes'})
        
        if data.get('mba_p', 0) >= 65:
            key_features.append({'feature': 'MBA Percentage', 'impact': 'positive', 'value': data['mba_p']})
        
        return jsonify({
            'status': 'success',
            'key_features': key_features
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)