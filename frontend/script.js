// API Configuration
const API_BASE_URL = 'https://your-new-backend-url.onrender.com';

// DOM Elements
const form = document.getElementById('predictionForm');
const predictBtn = document.getElementById('predictBtn');
const resetBtn = document.getElementById('resetBtn');
const exampleBtn = document.getElementById('exampleBtn');
const resultsCard = document.getElementById('resultsCard');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

// Example student data for quick testing
const exampleStudent = {
    gender: 'M',
    ssc_p: 85.0,
    ssc_b: 'Central',
    hsc_p: 78.0,
    hsc_b: 'Central',
    hsc_s: 'Science',
    CGPA: 7.5,
    degree_t: 'Sci&Tech',
    Internships: 'Yes',
    Skills: 80.0,
    specialisation: 'Mkt&Fin',
    mba_p: 65.0
};

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    checkApiHealth();
    loadModelInfo();
});

// Check API health
async function checkApiHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        console.log('API Status:', data);
    } catch (error) {
        showError('Cannot connect to the server. Please make sure the backend is running.');
    }
}

// Load model information
async function loadModelInfo() {
    try {
        const response = await fetch(`${API_BASE_URL}/model-info`);
        const data = await response.json();
        
        // Update stats with model info
        document.querySelector('.stat-card:nth-child(1) p').textContent = '90.7%';
        document.querySelector('.stat-card:nth-child(2) p').textContent = '93.5%';
        document.querySelector('.stat-card:nth-child(3) p').textContent = '215 Students';
    } catch (error) {
        console.error('Failed to load model info:', error);
    }
}

// Form submission handler
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(form);
    const studentData = {};
    
    for (let [key, value] of formData.entries()) {
        // Convert numeric strings to numbers
        if (['ssc_p', 'hsc_p', 'CGPA', 'Skills', 'mba_p'].includes(key)) {
            studentData[key] = parseFloat(value);
        } else {
            studentData[key] = value;
        }
    }
    
    // Validate data
    if (!validateForm(studentData)) {
        return;
    }
    
    // Make prediction
    await makePrediction(studentData);
});

// Form validation
function validateForm(data) {
    // Check required fields
    const required = ['gender', 'ssc_p', 'ssc_b', 'hsc_p', 'hsc_b', 'hsc_s', 
                     'CGPA', 'degree_t', 'Internships', 'Skills', 'specialisation', 'mba_p'];
    
    for (const field of required) {
        if (!data[field] && data[field] !== 0) {
            showError(`Please fill in the ${field.replace('_', ' ')} field.`);
            return false;
        }
    }
    
    // Validate ranges
    if (data.ssc_p < 0 || data.ssc_p > 100) {
        showError('SSC percentage must be between 0 and 100.');
        return false;
    }
    
    if (data.hsc_p < 0 || data.hsc_p > 100) {
        showError('HSC percentage must be between 0 and 100.');
        return false;
    }
    
    if (data.CGPA < 0 || data.CGPA > 10) {
        showError('CGPA must be between 0 and 10.');
        return false;
    }
    
    if (data.Skills < 0 || data.Skills > 100) {
        showError('Skills score must be between 0 and 100.');
        return false;
    }
    
    if (data.mba_p < 0 || data.mba_p > 100) {
        showError('MBA percentage must be between 0 and 100.');
        return false;
    }
    
    return true;
}

// Make prediction API call
async function makePrediction(studentData) {
    // Show loading spinner
    loadingSpinner.style.display = 'block';
    resultsCard.style.display = 'none';
    errorMessage.style.display = 'none';
    predictBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayResults(data);
        } else {
            showError(data.error || 'An error occurred during prediction.');
        }
    } catch (error) {
        showError('Failed to connect to the server. Please try again.');
        console.error('Prediction error:', error);
    } finally {
        loadingSpinner.style.display = 'none';
        predictBtn.disabled = false;
    }
}

// Display prediction results
function displayResults(data) {
    // Show results card
    resultsCard.style.display = 'block';
    
    // Update result badge
    const resultBadge = document.getElementById('resultBadge');
    const isPlaced = data.prediction === 'Placed';
    
    resultBadge.className = `result-badge ${isPlaced ? 'placed' : 'not-placed'}`;
    resultBadge.innerHTML = `
        <i class="fas ${isPlaced ? 'fa-check-circle' : 'fa-times-circle'}" style="font-size: 3rem; margin-bottom: 10px;"></i>
        <h3>${data.prediction}</h3>
        <p>Probability: ${data.confidence}</p>
    `;
    
    // Update confidence meter
    document.getElementById('confidenceValue').textContent = data.confidence;
    document.getElementById('confidenceFill').style.width = data.confidence;
    document.getElementById('confidenceLevel').textContent = data.confidence_level;
    
    // Update recommendation
    const recommendationBox = document.getElementById('recommendationBox');
    recommendationBox.innerHTML = `
        <i class="fas fa-lightbulb" style="color: var(--primary-color); margin-right: 10px;"></i>
        <strong>Recommendation:</strong> ${data.recommendation}
    `;
    
    // Update input summary
    const inputSummary = document.getElementById('inputSummary');
    inputSummary.innerHTML = `
        <h4><i class="fas fa-clipboard-list"></i> Student Summary</h4>
        <div class="summary-grid">
            <div class="summary-item"><span>CGPA:</span> <strong>${data.input_summary.CGPA}</strong></div>
            <div class="summary-item"><span>MBA %:</span> <strong>${data.input_summary.MBA_Percentage}</strong></div>
            <div class="summary-item"><span>Skills:</span> <strong>${data.input_summary.Skills}</strong></div>
            <div class="summary-item"><span>Internship:</span> <strong>${data.input_summary.Internship}</strong></div>
            <div class="summary-item"><span>Specialization:</span> <strong>${data.input_summary.Specialization}</strong></div>
        </div>
    `;
    
    // Scroll to results
    resultsCard.scrollIntoView({ behavior: 'smooth' });
}

// Reset form
resetBtn.addEventListener('click', () => {
    form.reset();
    resultsCard.style.display = 'none';
    errorMessage.style.display = 'none';
});

// Load example data
exampleBtn.addEventListener('click', () => {
    // Fill form with example data
    document.getElementById('gender').value = exampleStudent.gender;
    document.getElementById('ssc_p').value = exampleStudent.ssc_p;
    document.getElementById('ssc_b').value = exampleStudent.ssc_b;
    document.getElementById('hsc_p').value = exampleStudent.hsc_p;
    document.getElementById('hsc_b').value = exampleStudent.hsc_b;
    document.getElementById('hsc_s').value = exampleStudent.hsc_s;
    document.getElementById('CGPA').value = exampleStudent.CGPA;
    document.getElementById('degree_t').value = exampleStudent.degree_t;
    document.getElementById('Internships').value = exampleStudent.Internships;
    document.getElementById('Skills').value = exampleStudent.Skills;
    document.getElementById('specialisation').value = exampleStudent.specialisation;
    document.getElementById('mba_p').value = exampleStudent.mba_p;
});

// New prediction
function newPrediction() {
    resultsCard.style.display = 'none';
    form.scrollIntoView({ behavior: 'smooth' });
}

// Download report
function downloadReport() {
    // Get the displayed results
    const prediction = document.querySelector('.result-badge h3')?.textContent || 'Unknown';
    const confidence = document.getElementById('confidenceValue').textContent;
    const recommendation = document.getElementById('recommendationBox').innerText;
    
    // Create report content
    const reportContent = `
        STUDENT PLACEMENT PREDICTION REPORT
        Generated on: ${new Date().toLocaleString()}
        
        PREDICTION RESULTS
        =================
        Placement Status: ${prediction}
        Confidence: ${confidence}
        
        RECOMMENDATION
        ==============
        ${recommendation}
        
        INPUT SUMMARY
        =============
        ${document.querySelector('.summary-grid')?.innerText || 'N/A'}
        
        ---
        AI-Based Student Placement Predictor
        Model Accuracy: 90.7%
    `;
    
    // Create and download file
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `placement-report-${new Date().getTime()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Show error message
function showError(message) {
    errorText.textContent = message;
    errorMessage.style.display = 'flex';
    resultsCard.style.display = 'none';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

// Real-time input validation
document.querySelectorAll('input[type="number"]').forEach(input => {
    input.addEventListener('input', function() {
        const min = parseFloat(this.min) || 0;
        const max = parseFloat(this.max) || 100;
        const value = parseFloat(this.value);
        
        if (value < min) this.value = min;
        if (value > max) this.value = max;
    });
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl + Enter to submit form
    if (e.ctrlKey && e.key === 'Enter') {
        form.dispatchEvent(new Event('submit'));
    }
    
    // Escape to reset
    if (e.key === 'Escape') {
        resetBtn.click();
    }
});