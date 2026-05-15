// All API calls in one place
export const submitPrediction = async (formData) => {
  // Replace with your actual API endpoint
  const response = await fetch('https://api.example.com/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });
  return response.json();
};