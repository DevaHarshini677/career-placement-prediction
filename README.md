# AI Student Placement Prediction System

A full ML web app to predict whether a student will be placed or not based on his/her performance, work experience, and employability test scores.

**Live Demo:** https://career-placement-prediction.netlify.app

**GitHub:** https://github.com/DevaHarshini677/career-placement-prediction

This AI student placement predictor predicts the probability of placement for a student using a Random Forest classification model. It accepts student information like grades, board, degrees, and test scores.

You will be able to input student data, generate a prediction, save results, review similar past predictions, and even download the report in PDF format in the app.

## Features

- Input student academic and personal details over computers.
- Machine learning to predict placement probability.
- Display prediction result and probability.
- Prediction history and students protected.
- Store prediction reports as PDF.
- Noted model performance statistics.
- Web deployment.

## Technology Stack

| Component                   | Technologies Used           |
| --------------------------- | --------------------------- |
| Frontend                    | HTML + CSS, JS              |
| Backend                     | Flask, Python               |
| Machine Learning            | Pandas, NumPy, Scikit-learn |
| Machine Learning Algorithms | Random Forest               |
| Database                    | MongoDB Atlas & PyMongo     |
| API                         | REST API                    |
| Deployment                  | Netlify, Render             |
| Versioning                  | Git, GitHub                 |

## Machine Learning

The model is trained on 215 student records for placements.

### Features of Input

So in this model, we have 10 features:

1. Gender
2. Percentage of secondary school score
3. Secondary school board
4. Higher secondary board mark sheet
5. Board of higher secondary
6. Higher secondary stream
7. Degree %
8. Degree class
9. Job experience
10. Employability % test

### Model Performance

| Metric              |        Result |
| ------------------- | ------------: |
| Algorithm           | Random Forest |
| Testing Accuracy    |        86.05% |
| Precision           |        90.00% |
| Recall              |        90.00% |
| F1 Score            |        90.00% |
| ROC-AUC             |        88.59% |
| Cross-validation F1 |        92.71% |

Test dataset is small. Results do not use actual placement results.

## Architecture of Application

```text
Student
   |
   v
Frontend (HTML / CSS / JS)
   |
   v
Flask REST API
   |
   +-------------------+
   |                   |
   v                   v
Random Forest      MongoDB Atlas
Model               Database
   |                   |
   v                   v
Prediction Result  Student Records
   |                Prediction Records
   v
PDF Report
```

## Layout of Project

```text
placement_predictor/
|
|-- backend/
|   |-- app.py
|   |-- train_model.py
|   |-- requirements.txt
|   |-- Procfile
|   |-- runtime.txt
|   |
|   |-- data/
|   |   |-- Placement_Data_Full_Class.csv
|   |
|   |-- model/
|       |-- student_placement_predictor.pkl
|       |-- model_features.json
|       |-- project_report.json
|
|-- frontend/
|   |-- index.html
|   |-- styles.css
|   |-- script.js
|   |-- bootstrap.html
|
|-- render.yaml
|-- .gitignore
|-- README.md
```

## Installation & Setup

### 1. Clone the repo

```bash
git clone https://github.com/DevaHarshini677/career-placement-prediction
cd career-placement-prediction
```

### 2. Setup backend

```bash
cd backend
python -m venv venv
```

**Windows: Enable environment:**

```powershell
.\venv\Scripts\Activate.ps1
```

**Dependency Install:**

```bash
pip install -r requirements.txt
```

### 3. Set the environment variables

In the backend directory, create a `.env` file.

Input your MongoDB Atlas connection string:

```env
MONGODB_URI=your_connection_string_for_mongodb
MONGODB_DATABASE=placement_prediction
```

Never expose your database credentials or push `.env` file.

### 4. Run the server

```bash
python app.py
```

Running on:

`http://127.0.0.1:5000/`

(Press CTRL+C to quit.)

### 5. Start frontend

In VS Code, open the frontend folder. Open `index.html` using the Live Server extension.

In `script.js`, change the API URL for testing:

```text
http://127.0.0.1:5000
```

Render backend URL for live version.

## Deployment

| Component | Platform      |
| --------- | ------------- |
| Frontend  | Netlify       |
| Backend   | Render        |
| Database  | MongoDB Atlas |

**App Live:** https://career-placement-prediction.netlify.app/

## Primary Limitations

- Trained on a small sample of 215 students.
- Specialization of degrees and history of higher education - not used as predictors.
- Predictions are estimates only and not guaranteed placements.

## Optimized for Tomorrow

- Train on larger and more diverse datasets.
- Include validation for model generalization.
- Implement authentication and role-based access control.
- Enhance data security and privacy.
- Work on different machine learning algorithms and feature engineering.

## The Author

**Gutta Harshini Deva**

Machine Learning/AI Learner & Data Science Student

- GitHub: https://github.com/DevaHarshini677
- LinkedIn: https://linkedin.com/in/deva-harshini-gutta-746815374

Real-time project involving machine learning, web design, cloud, and database integration.

## Screenshots

### Homepage

![Homepage](screenshots/homepage.png)

### Prediction Result

![Prediction Result](screenshots/prediction-result.png)

### Prediction History

![Prediction History](screenshots/prediction_history.png)
