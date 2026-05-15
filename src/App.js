import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GraduationCap, 
  Briefcase, 
  TrendingUp, 
  Award,
  Sparkles,
  ChevronRight,
  Brain,
  Target,
  Users,
  Globe,
  Zap,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Rocket,
  Heart,
  Send,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Download,
  Bookmark
} from 'lucide-react';

// Import API services
import { getPrediction, testBackend } from './services/api';

// Custom Hook for saving data to localStorage
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      setStoredValue(value);
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue];
};

const App = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    education: '',
    graduationYear: '',
    branch: '',
    skills: '',
    experience: '',
    projects: '',
    internships: '',
    certifications: '',
    cgpa: '',
    preferredRole: '',
    preferredLocation: '',
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [savedPredictions, setSavedPredictions] = useLocalStorage('savedPredictions', []);
  const [backendStatus, setBackendStatus] = useState('checking');

  // Test backend connection when app loads
  useEffect(() => {
    const checkBackend = async () => {
      const result = await testBackend();
      if (result) {
        setBackendStatus('connected');
        console.log('🎉 Backend is connected and ready!');
      } else {
        setBackendStatus('disconnected');
        console.warn('⚠️ Backend not connected. Using mock data fallback.');
      }
    };
    checkBackend();
  }, []);

  const steps = [
    { title: "Personal Info", icon: User, color: "from-blue-400 to-blue-600" },
    { title: "Education", icon: GraduationCap, color: "from-purple-400 to-purple-600" },
    { title: "Skills", icon: Brain, color: "from-pink-400 to-pink-600" },
    { title: "Experience", icon: Briefcase, color: "from-orange-400 to-orange-600" },
    { title: "Preferences", icon: Target, color: "from-green-400 to-green-600" }
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Mock prediction fallback (if backend is not available)
  const generateMockPrediction = () => {
    const roles = [
      "Software Engineer", "Data Scientist", "Product Manager", 
      "DevOps Engineer", "Frontend Developer", "Backend Developer"
    ];
    
    const companies = [
      { name: "Google", logo: "🏢", color: "from-blue-400 to-blue-600" },
      { name: "Microsoft", logo: "💻", color: "from-red-400 to-red-600" },
      { name: "Amazon", logo: "📦", color: "from-orange-400 to-orange-600" }
    ];

    return {
      overallScore: Math.floor(Math.random() * 40 + 60),
      placementProbability: Math.floor(Math.random() * 30 + 70),
      expectedSalary: `₹${Math.floor(Math.random() * 15 + 8)} LPA`,
      topRoles: roles.sort(() => 0.5 - Math.random()).slice(0, 5).map(role => ({
        name: role,
        match: Math.floor(Math.random() * 30 + 70)
      })),
      recommendedCompanies: companies.map(c => ({ 
        ...c, 
        match: Math.floor(Math.random() * 30 + 70) 
      })),
      skillsToImprove: ["System Design", "Data Structures", "Communication Skills"],
      strengths: ["Technical Knowledge", "Project Experience", "Academic Performance"]
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      let result;
      
      if (backendStatus === 'connected') {
        // Call real backend API
        console.log('📡 Calling backend API...');
        result = await getPrediction(formData);
        console.log('✅ Backend response received:', result);
      } else {
        // Use mock data fallback
        console.log('🔄 Using mock prediction (backend not available)');
        result = generateMockPrediction();
      }
      
      setPrediction(result);
      setShowResults(true);
    } catch (error) {
      console.error('❌ Error:', error);
      // Fallback to mock data if API fails
      const mockResult = generateMockPrediction();
      setPrediction(mockResult);
      setShowResults(true);
      alert('Backend not available. Showing demo prediction.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    switch(currentStep) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField
                icon={User}
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
              />
              <InputField
                icon={Mail}
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
              />
              <InputField
                icon={Phone}
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 234 567 890"
              />
              <InputField
                icon={MapPin}
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="New York, USA"
              />
            </div>
          </motion.div>
        );
      
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SelectField
                icon={GraduationCap}
                label="Education Level"
                name="education"
                value={formData.education}
                onChange={handleChange}
                options={[
                  "High School",
                  "Bachelor's Degree",
                  "Master's Degree",
                  "PhD"
                ]}
              />
              <InputField
                icon={Calendar}
                label="Graduation Year"
                name="graduationYear"
                type="number"
                value={formData.graduationYear}
                onChange={handleChange}
                placeholder="2024"
              />
              <InputField
                icon={BookOpen}
                label="Branch/Department"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                placeholder="Computer Science"
              />
              <InputField
                icon={Award}
                label="CGPA/Percentage"
                name="cgpa"
                type="number"
                step="0.01"
                value={formData.cgpa}
                onChange={handleChange}
                placeholder="8.5"
              />
            </div>
          </motion.div>
        );
      
      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-6">
              <TextAreaField
                icon={Brain}
                label="Skills (comma separated)"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="React, Python, JavaScript, Machine Learning, SQL"
              />
              <InputField
                icon={Award}
                label="Certifications"
                name="certifications"
                value={formData.certifications}
                onChange={handleChange}
                placeholder="AWS Certified, Google Analytics, etc."
              />
            </div>
          </motion.div>
        );
      
      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-6">
              <InputField
                icon={Briefcase}
                label="Years of Experience"
                name="experience"
                type="number"
                step="0.5"
                value={formData.experience}
                onChange={handleChange}
                placeholder="2"
              />
              <TextAreaField
                icon={Rocket}
                label="Projects"
                name="projects"
                value={formData.projects}
                onChange={handleChange}
                placeholder="E-commerce Platform, AI Chatbot, etc."
              />
              <InputField
                icon={Users}
                label="Internships"
                name="internships"
                value={formData.internships}
                onChange={handleChange}
                placeholder="Google, Microsoft, etc."
              />
            </div>
          </motion.div>
        );
      
      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-6">
              <SelectField
                icon={Target}
                label="Preferred Role"
                name="preferredRole"
                value={formData.preferredRole}
                onChange={handleChange}
                options={[
                  "Software Engineer",
                  "Data Scientist",
                  "Product Manager",
                  "DevOps Engineer",
                  "Frontend Developer",
                  "Backend Developer",
                  "Full Stack Developer"
                ]}
              />
              <InputField
                icon={Globe}
                label="Preferred Location"
                name="preferredLocation"
                value={formData.preferredLocation}
                onChange={handleChange}
                placeholder="Remote / On-site / Hybrid"
              />
            </div>
          </motion.div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Backend Status Indicator */}
      <div className="fixed top-20 right-4 z-50">
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
          backendStatus === 'connected' 
            ? 'bg-green-500 text-white' 
            : backendStatus === 'disconnected'
            ? 'bg-red-500 text-white'
            : 'bg-yellow-500 text-white'
        }`}>
          {backendStatus === 'connected' ? '🔗 Backend Connected' : 
           backendStatus === 'disconnected' ? '⚠️ Backend Offline (Demo Mode)' : 
           '🔄 Checking Backend...'}
        </div>
      </div>

      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: '4s' }} />
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        {/* Header */}
        <motion.header 
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="glass-morphism sticky top-0 z-50 border-b border-white/20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <motion.div 
                className="flex items-center space-x-3"
                whileHover={{ scale: 1.05 }}
              >
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Career<span className="text-gradient">Predict</span></h1>
                  <p className="text-sm text-gray-600">AI-Powered Career Guidance</p>
                </div>
              </motion.div>
              
              <div className="flex items-center space-x-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium flex items-center space-x-2"
                  onClick={() => {
                    setShowResults(false);
                    setCurrentStep(0);
                  }}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Get Started</span>
                </motion.button>
                
                {/* Saved Predictions Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    alert(`📊 You have ${savedPredictions.length} saved prediction(s)!\n\nOpen Console (F12) to see details.`);
                    console.log('=== SAVED PREDICTIONS ===');
                    console.log(`Total: ${savedPredictions.length}`);
                    console.log('Details:', savedPredictions);
                    if (savedPredictions.length > 0) {
                      console.log('Latest:', savedPredictions[savedPredictions.length - 1]);
                    }
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg font-medium flex items-center space-x-2"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>Saved ({savedPredictions.length})</span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Hero Section */}
        {!showResults && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
          >
            <div className="text-center mb-12">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-5xl md:text-6xl font-bold text-gray-800 mb-6"
              >
                Discover Your Perfect
                <span className="text-gradient block">Career Path</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl text-gray-600 max-w-3xl mx-auto"
              >
                Use AI-powered predictions to find the best career opportunities based on your skills, education, and experience.
              </motion.p>
            </div>

            {/* Stats */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
            >
              {[
                { icon: Users, value: "10K+", label: "Successful Placements", color: "from-blue-400 to-blue-600" },
                { icon: Briefcase, value: "500+", label: "Partner Companies", color: "from-purple-400 to-purple-600" },
                { icon: TrendingUp, value: "95%", label: "Prediction Accuracy", color: "from-pink-400 to-pink-600" }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  className="glass-morphism rounded-2xl p-6 text-center"
                >
                  <div className={`inline-flex p-3 bg-gradient-to-r ${stat.color} rounded-xl mb-4`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-3xl font-bold text-gray-800 mb-2">{stat.value}</h3>
                  <p className="text-gray-600">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Form */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="max-w-4xl mx-auto"
            >
              <div className="glass-morphism rounded-3xl p-8">
                {/* Progress Steps */}
                <div className="mb-8">
                  <div className="flex items-center justify-between">
                    {steps.map((step, index) => (
                      <motion.div
                        key={index}
                        className="flex-1 relative"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-center">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.1 }}
                            className={`flex items-center justify-center w-10 h-10 rounded-full cursor-pointer transition-all ${
                              index <= currentStep 
                                ? `bg-gradient-to-r ${step.color} text-white shadow-lg` 
                                : 'bg-gray-200 text-gray-500'
                            }`}
                            onClick={() => setCurrentStep(index)}
                          >
                            <step.icon className="w-5 h-5" />
                          </motion.button>
                          {index < steps.length - 1 && (
                            <div className={`flex-1 h-1 mx-2 rounded ${
                              index < currentStep ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-200'
                            }`} />
                          )}
                        </div>
                        <p className={`text-sm mt-2 ${index <= currentStep ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>
                          {step.title}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Form Content */}
                <form onSubmit={handleSubmit}>
                  <AnimatePresence mode="wait">
                    {renderStepContent()}
                  </AnimatePresence>

                  {/* Navigation Buttons */}
                  <div className="flex justify-between mt-8">
                    <motion.button
                      type="button"
                      onClick={prevStep}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-6 py-3 rounded-xl font-medium flex items-center space-x-2 ${
                        currentStep === 0 
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                      disabled={currentStep === 0}
                    >
                      <ChevronRight className="w-5 h-5 rotate-180" />
                      <span>Previous</span>
                    </motion.button>

                    {currentStep < steps.length - 1 ? (
                      <motion.button
                        type="button"
                        onClick={nextStep}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium flex items-center space-x-2"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-5 h-5" />
                      </motion.button>
                    ) : (
                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={loading}
                        className="px-8 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl font-medium flex items-center space-x-2 disabled:opacity-50"
                      >
                        {loading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Analyzing...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5" />
                            <span>Get Prediction</span>
                          </>
                        )}
                      </motion.button>
                    )}
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.section>
        )}

        {/* Results Section */}
        <AnimatePresence>
          {showResults && prediction && (
            <motion.section
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
            >
              {/* Success Message */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center mb-12"
              >
                <motion.div
                  animate={{ 
                    rotate: [0, 10, -10, 10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="inline-flex p-4 bg-gradient-to-r from-green-400 to-teal-400 rounded-full mb-6"
                >
                  <CheckCircle2 className="w-12 h-12 text-white" />
                </motion.div>
                <h2 className="text-4xl font-bold text-gray-800 mb-4">
                  Your Career Analysis is Ready!
                </h2>
                <p className="text-xl text-gray-600">
                  Based on your profile, here's what we found
                </p>
              </motion.div>

              {/* Score Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {[
                  { 
                    icon: Award, 
                    label: "Overall Score", 
                    value: prediction.overallScore,
                    color: "from-blue-400 to-blue-600",
                    suffix: "%"
                  },
                  { 
                    icon: TrendingUp, 
                    label: "Placement Probability", 
                    value: prediction.placementProbability,
                    color: "from-purple-400 to-purple-600",
                    suffix: "%"
                  },
                  { 
                    icon: Briefcase, 
                    label: "Expected Salary", 
                    value: prediction.expectedSalary,
                    color: "from-pink-400 to-pink-600",
                    suffix: ""
                  }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="glass-morphism rounded-2xl p-6"
                    onMouseEnter={() => setHoveredCard(index)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <div className={`inline-flex p-3 bg-gradient-to-r ${item.color} rounded-xl mb-4 transition-all duration-300 ${
                      hoveredCard === index ? 'scale-110' : ''
                    }`}>
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-gray-600 mb-2">{item.label}</p>
                    <p className="text-3xl font-bold text-gray-800">
                      {item.value}{item.suffix}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Recommended Roles */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-morphism rounded-2xl p-8 mb-8"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Top Recommended Roles</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {prediction.topRoles.map((role, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.05, x: 5 }}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl"
                    >
                      <span className="font-medium text-gray-700">{role.name}</span>
                      <span className="px-2 py-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg text-sm font-semibold">
                        {role.match}% Match
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Recommended Companies */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-morphism rounded-2xl p-8 mb-8"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Top Matching Companies</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {prediction.recommendedCompanies.map((company, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.05 }}
                      className="p-6 bg-gradient-to-br from-white to-gray-50 rounded-xl text-center"
                    >
                      <div className={`text-4xl mb-3`}>{company.logo || '🏢'}</div>
                      <h4 className="font-bold text-gray-800 mb-2">{company.name}</h4>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${company.match}%` }}
                          transition={{ delay: 0.5 + index * 0.1, duration: 1 }}
                          className={`h-2 rounded-full bg-gradient-to-r ${company.color || 'from-blue-400 to-blue-600'}`}
                        />
                      </div>
                      <p className="text-sm text-gray-600">{company.match}% Match</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Skills Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="glass-morphism rounded-2xl p-8"
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="p-2 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">Your Strengths</h3>
                  </div>
                  <div className="space-y-4">
                    {(prediction.strengths || ["Technical Skills", "Problem Solving", "Communication"]).map((strength, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        className="flex items-center space-x-3 p-3 bg-gradient-to-r from-green-50 to-teal-50 rounded-lg"
                      >
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <span className="text-gray-700">{strength}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="glass-morphism rounded-2xl p-8"
                >
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">Skills to Improve</h3>
                  </div>
                  <div className="space-y-4">
                    {(prediction.skillsToImprove || ["System Design", "Data Structures", "Communication"]).map((skill, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        className="flex items-center space-x-3 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg"
                      >
                        <Clock className="w-5 h-5 text-orange-500" />
                        <span className="text-gray-700">{skill}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex justify-center space-x-4"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowResults(false);
                    setCurrentStep(0);
                  }}
                  className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium flex items-center space-x-2"
                >
                  <ArrowRight className="w-5 h-5" />
                  <span>Start Over</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const newPrediction = {
                      id: Date.now(),
                      date: new Date().toLocaleDateString(),
                      time: new Date().toLocaleTimeString(),
                      score: prediction.overallScore,
                      probability: prediction.placementProbability,
                      salary: prediction.expectedSalary,
                      topRole: prediction.topRoles[0]?.name,
                      topCompany: prediction.recommendedCompanies[0]?.name,
                      strengths: prediction.strengths,
                      skillsToImprove: prediction.skillsToImprove,
                      formData: {
                        name: formData.name,
                        education: formData.education,
                        skills: formData.skills,
                        experience: formData.experience
                      }
                    };
                    setSavedPredictions([...savedPredictions, newPrediction]);
                    alert(`✅ Prediction saved locally!\n\nYou now have ${savedPredictions.length + 1} saved prediction(s).\nCheck Console (F12) for details.`);
                    console.log('=== NEW PREDICTION SAVED ===');
                    console.log(newPrediction);
                    console.log('Total saved:', savedPredictions.length + 1);
                  }}
                  className="px-8 py-4 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl font-medium flex items-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Save Prediction</span>
                </motion.button>
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="glass-morphism mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <Brain className="w-6 h-6 text-purple-500" />
                  <span className="font-bold text-gray-800">CareerPredict</span>
                </div>
                <p className="text-gray-600 text-sm">
                  AI-powered career guidance platform helping students and professionals find their perfect career path.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-4">Quick Links</h4>
                <ul className="space-y-2">
                  <li><button onClick={() => console.log('About Us')} className="text-gray-600 hover:text-purple-500 transition">About Us</button></li>
                  <li><button onClick={() => console.log('How It Works')} className="text-gray-600 hover:text-purple-500 transition">How It Works</button></li>
                  <li><button onClick={() => console.log('Success Stories')} className="text-gray-600 hover:text-purple-500 transition">Success Stories</button></li>
                  <li><button onClick={() => console.log('FAQs')} className="text-gray-600 hover:text-purple-500 transition">FAQs</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-4">Resources</h4>
                <ul className="space-y-2">
                  <li><button onClick={() => console.log('Blog')} className="text-gray-600 hover:text-purple-500 transition">Blog</button></li>
                  <li><button onClick={() => console.log('Career Guide')} className="text-gray-600 hover:text-purple-500 transition">Career Guide</button></li>
                  <li><button onClick={() => console.log('Interview Tips')} className="text-gray-600 hover:text-purple-500 transition">Interview Tips</button></li>
                  <li><button onClick={() => console.log('Skill Development')} className="text-gray-600 hover:text-purple-500 transition">Skill Development</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-4">Connect With Us</h4>
                <div className="flex space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.1, y: -2 }}
                    onClick={() => window.open('https://facebook.com', '_blank')}
                    className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1, y: -2 }}
                    onClick={() => window.open('https://twitter.com', '_blank')}
                    className="w-10 h-10 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg flex items-center justify-center text-white"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.937 4.937 0 004.604 3.417 9.868 9.868 0 01-6.102 2.104c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 0021.36-12.838c0-.209 0-.416-.015-.622a9.93 9.93 0 002.46-2.548l-.047-.02z" />
                    </svg>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1, y: -2 }}
                    onClick={() => window.open('https://instagram.com', '_blank')}
                    className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center text-white"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1112.324 0 6.162 6.162 0 01-12.324 0zM12 16a4 4 0 110-8 4 4 0 010 8zm4.965-10.405a1.44 1.44 0 112.881.001 1.44 1.44 0 01-2.881-.001z" />
                    </svg>
                  </motion.button>
                </div>
              </div>
            </div>
            <div className="border-t border-gray-200 mt-8 pt-8 text-center">
              <p className="text-gray-600 text-sm">
                © 2026 CareerPredict. All rights reserved. Made with <Heart className="w-4 h-4 inline text-red-500" /> for your career success.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

// Reusable Components
const InputField = ({ icon: Icon, label, name, type = "text", value, onChange, placeholder, step }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-2"
  >
    <label className="flex items-center space-x-2 text-gray-700 font-medium">
      <Icon className="w-4 h-4 text-purple-500" />
      <span>{label}</span>
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      step={step}
      placeholder={placeholder}
      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
    />
  </motion.div>
);

const SelectField = ({ icon: Icon, label, name, value, onChange, options }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-2"
  >
    <label className="flex items-center space-x-2 text-gray-700 font-medium">
      <Icon className="w-4 h-4 text-purple-500" />
      <span>{label}</span>
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
    >
      <option value="">Select {label}</option>
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  </motion.div>
);

const TextAreaField = ({ icon: Icon, label, name, value, onChange, placeholder }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-2"
  >
    <label className="flex items-center space-x-2 text-gray-700 font-medium">
      <Icon className="w-4 h-4 text-purple-500" />
      <span>{label}</span>
    </label>
    <textarea
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows="3"
      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
    />
  </motion.div>
);

export default App;