// API Configuration
const API_URL = 'http://localhost:5001/api';

// Test backend connection
export const testBackend = async () => {
  try {
    const response = await fetch(`${API_URL}/test`);
    const data = await response.json();
    console.log('✅ Backend connection successful:', data);
    return data;
  } catch (error) {
    console.error('❌ Backend not reachable:', error);
    return null;
  }
};

// Get prediction from backend
export const getPrediction = async (formData) => {
  try {
    const response = await fetch(`${API_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📊 Prediction received:', data);
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Save prediction to backend (for future use)
export const savePredictionToBackend = async (userId, prediction) => {
  try {
    const response = await fetch(`${API_URL}/save-prediction`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, prediction }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('💾 Prediction saved to backend:', data);
    return data;
  } catch (error) {
    console.error('Save error:', error);
    throw error;
  }
};