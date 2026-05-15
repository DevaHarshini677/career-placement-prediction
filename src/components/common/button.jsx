import React from 'react';
import { motion } from 'framer-motion';

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-500 to-purple-500 text-white',
    secondary: 'bg-white text-gray-700 hover:bg-gray-50',
    success: 'bg-gradient-to-r from-green-500 to-teal-500 text-white',
    danger: 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-xl font-medium flex items-center space-x-2 ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </motion.button>
  );
};

export default Button;