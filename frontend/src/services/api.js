import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000, // 2 min for OCR
});

// Upload image to server
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post('/upload-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data;
};

// Extract text from image via OCR
export const extractText = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post('/extract-text', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data;
};

// Analyze food ingredients
export const analyzeFood = async (extractedText, productName = '') => {
  const { data } = await api.post('/analyze-food', { extractedText, productName });
  return data;
};

// Save scan to database
export const saveScan = async (scanData) => {
  const { data } = await api.post('/save-scan', scanData);
  return data;
};

// Get scan history
export const getScanHistory = async (page = 1, limit = 20) => {
  const { data } = await api.get(`/scan-history?page=${page}&limit=${limit}`);
  return data;
};

// Get single scan
export const getScan = async (id) => {
  const { data } = await api.get(`/scan-history/${id}`);
  return data;
};

// Delete a scan
export const deleteScan = async (id) => {
  const { data } = await api.delete(`/scan-history/${id}`);
  return data;
};

export default api;
