import React, { useState } from 'react';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { useAppContext } from '../context/AppContext';
import { Brain, Sparkles } from 'lucide-react';

const HomePage = () => {
  const { state, dispatch } = useAppContext();
  const [showResults, setShowResults] = useState(false);
  const [prediction, setPrediction] = useState(null);

  // Copy your existing form and results logic here
  // For now, a simplified version:

  const generateMockPrediction = () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    setTimeout(() => {
      const mockData = {
        overallScore: 85,
        placementProbability: 78,
        expectedSalary: "₹12 LPA",
        topRoles: [
          { name: "Software Engineer", match: 92 },
          { name: "Data Scientist", match: 85 }
        ]
      };
      setPrediction(mockData);
      setShowResults(true);
      dispatch({ type: 'SET_LOADING', payload: false });
    }, 2000);
  };

  if (state.loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl mb-4">
            <Brain className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Discover Your Perfect
            <span className="text-gradient block">Career Path</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            AI-powered career guidance to help you find the best opportunities
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <Button onClick={generateMockPrediction} variant="primary" className="w-full justify-center">
            <Sparkles className="w-5 h-5" />
            <span>Get Prediction</span>
          </Button>
        </div>

        {showResults && prediction && (
          <div className="mt-12 p-6 bg-white rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Your Results</h2>
            <p>Overall Score: {prediction.overallScore}%</p>
            <p>Placement Probability: {prediction.placementProbability}%</p>
            <p>Expected Salary: {prediction.expectedSalary}</p>
            <Button 
              onClick={() => {
                dispatch({ 
                  type: 'SAVE_PREDICTION', 
                  payload: { id: Date.now(), prediction, date: new Date() }
                });
                alert('Saved!');
              }}
              variant="success"
              className="mt-4"
            >
              Save Prediction
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;