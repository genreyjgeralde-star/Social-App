import axios from 'axios';
import { Platform } from "react-native";

// Use AsyncStorage for native, localStorage for web
const storage = Platform.OS === "web"
  ? {
      getItem: (key: string) => Promise.resolve(localStorage.getItem(key) || null),
      setItem: (key: string, value: string) => Promise.resolve(localStorage.setItem(key, value)),
      removeItem: (key: string) => Promise.resolve(localStorage.removeItem(key)),
    }
  : require("@react-native-async-storage/async-storage").default;

// API Configuration
// For development: use your computer's LAN IP with php artisan serve --host=0.0.0.0 --port=8001
// Find your LAN IP: Windows 'ipconfig', Mac 'System Preferences → Network', Linux 'ip addr'
// Replace '192.168.1.xxx' with your actual IP address
const API_BASE_URL = __DEV__
  ? 'http://192.168.100.15:8000/api'  // Update with your LAN IP
  : 'https://your-production-api.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true, // Important for Sanctum CSRF cookie
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await storage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage
      await storage.removeItem('token');
      // Optionally redirect to login
    }
    return Promise.reject(error);
  }
);

// Auth API functions
export const authApi = {
  // Register new user
  register: async (name: string, email: string, password: string) => {
    const response = await api.post('/register', {
      name,
      email,
      password,
      password_confirmation: password
    });
    return response.data; // { user, token }
  },

  // Login user
  login: async (email: string, password: string) => {
    const response = await api.post('/login', { email, password });
    return response.data; // { user, token }
  },

  // Logout user
  logout: async () => {
    const response = await api.post('/logout');
    return response.data;
  },

  // Get current authenticated user
  getUser: async () => {
    const response = await api.get('/user');
    return response.data;
  },

  // Fetch CSRF cookie (for Sanctum)
  getCsrfCookie: async () => {
    await api.get('/sanctum/csrf-cookie');
  },
};

export default api;