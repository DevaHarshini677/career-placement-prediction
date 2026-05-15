const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Simple test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!', success: true });
});

// Prediction route (mock)
app.post('/api/predict', (req, res) => {
  const { name, skills, education, experience, cgpa } = req.body;
  
  console.log('Received prediction request:', { name, skills, education });
  
  // Mock prediction response
  const prediction = {
    overallScore: Math.floor(Math.random() * 40 + 60),
    placementProbability: Math.floor(Math.random() * 30 + 70),
    expectedSalary: `₹${Math.floor(Math.random() * 15 + 8)} LPA`,
    topRoles: [
      { name: "Software Engineer", match: Math.floor(Math.random() * 30 + 70) },
      { name: "Data Scientist", match: Math.floor(Math.random() * 30 + 70) },
      { name: "Product Manager", match: Math.floor(Math.random() * 30 + 70) }
    ],
    recommendedCompanies: [
      { name: "Google", match: Math.floor(Math.random() * 30 + 70) },
      { name: "Microsoft", match: Math.floor(Math.random() * 30 + 70) },
      { name: "Amazon", match: Math.floor(Math.random() * 30 + 70) }
    ],
    strengths: ["Technical Skills", "Problem Solving", "Communication"],
    skillsToImprove: ["System Design", "Leadership", "Cloud Computing"]
  };
  
  res.json(prediction);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Test the API at: http://localhost:${PORT}/api/test`);
});