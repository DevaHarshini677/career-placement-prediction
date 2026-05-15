// Helper functions you use often
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString();
};

export const calculateMatchPercentage = (score) => {
  return Math.min(Math.max(score, 0), 100);
};