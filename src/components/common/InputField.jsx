import React from 'react';
import { motion } from 'framer-motion';

const InputField = ({ icon: Icon, label, name, type = "text", value, onChange, placeholder, step, error }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2"
    >
      <label className="flex items-center space-x-2 text-gray-700 font-medium">
        {Icon && <Icon className="w-4 h-4 text-purple-500" />}
        <span>{label}</span>
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        step={step}
        placeholder={placeholder}
        className={`w-full px-4 py-3 bg-white/50 border ${error ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all`}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </motion.div>
  );
};

export default InputField;