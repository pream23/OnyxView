import axios from 'axios';

// In development, Vite proxies /api requests to http://localhost:5000.
// Set VITE_API_BASE_URL in client/.env to point to a different backend URL if needed.
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetch all furniture items from MySQL via Express API.
 */
export async function fetchFurnitureList() {
  const response = await apiClient.get('/furniture');
  return response.data.data;
}

/**
 * Fetch a single furniture item by ID.
 */
export async function fetchFurnitureById(id) {
  const response = await apiClient.get(`/furniture/${id}`);
  return response.data.data;
}

/**
 * Fetch all saved configurations joined with furniture metadata.
 */
export async function fetchAllConfigurations() {
  const response = await apiClient.get('/configurations');
  return response.data.data;
}

/**
 * Fetch the latest saved configuration for a specific furniture ID.
 * Returns null when the product exists but has not been customized yet.
 */
export async function fetchConfigurationByFurnitureId(furnitureId) {
  const response = await apiClient.get(`/configurations/${furnitureId}`);
  return response.data.data;
}

/**
 * Save or update a furniture configuration in MySQL.
 */
export async function saveFurnitureConfiguration(payload) {
  const response = await apiClient.post('/configurations', payload);
  return response.data;
}

/**
 * Extract a clear, user-facing error message from an Axios error.
 */
export function getApiErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please verify the backend server is responding.';
  }

  if (error.request) {
    return 'Cannot reach the OnyxView API server. Make sure the Express backend is running on port 5000.';
  }

  return error.message || 'An unexpected error occurred.';
}

export default apiClient;
