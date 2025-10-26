// client/src/services/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Redirect to login or refresh token
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Distribution API
export const getDistributionPlot = (distribution, params, range) => {
  return api.post('/distributions/plot', { distribution, params, range });
};

export const generateDistributionSamples = (distribution, params, size) => {
  return api.post('/distributions/sample', { distribution, params, size });
};

// Hypothesis Testing API
export const runTTest = (sample1, sample2, type, populationMean, alpha) => {
  return api.post('/hypothesis/t-test', { sample1, sample2, type, populationMean, alpha });
};

export const runChiSquareTest = (observed, expected, alpha) => {
  return api.post('/hypothesis/chi-square', { observed, expected, alpha });
};

export const runAnovaTest = (samples, alpha) => {
  return api.post('/hypothesis/anova', { samples, alpha });
};

// Regression API
export const runLinearRegression = (x, y) => {
  return api.post('/regression/linear', { x, y });
};

export const runPolynomialRegression = (x, y, degree) => {
  return api.post('/regression/polynomial', { x, y, degree });
};

// Data Generation API
export const generateDistributionData = (distribution, params, size, seed) => {
  return api.post('/data/generate', { distribution, params, size, seed });
};

export const generateCorrelatedData = (size, correlation, xDistribution, xParams, noiseStd) => {
  return api.post('/data/correlated', { size, correlation, xDistribution, xParams, noiseStd });
};

// --- NEW: Analysis API ---
export const saveAnalysis = (analysisData) => {
  return api.post('/analyses', analysisData);
};

export const getAnalyses = () => {
  return api.get('/analyses');
};

export const getAnalysisById = (id) => {
  return api.get(`/analyses/${id}`);
};

export const deleteAnalysis = (id) => {
  return api.delete(`/analyses/${id}`);
};

export default api;