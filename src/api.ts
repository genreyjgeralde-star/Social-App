import axios from 'axios';
import * as SecureStore from "expo-secure-store";

// Storage using expo-secure-store (works in Expo Go)
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await SecureStore.deleteItemAsync(key);
  },
};

// API Configuration
// For development: use your computer's LAN IP with php artisan serve --host=0.0.0.0 --port=8000
// Find your LAN IP: Windows 'ipconfig', Mac 'System Preferences → Network', Linux 'ip addr'
// IMPORTANT: Update this to your actual LAN IP for mobile Expo Go to work!
const API_BASE_URL = __DEV__
  ? 'http://192.168.100.15:8000/api'  // UPDATE THIS TO YOUR ACTUAL LAN IP
  : 'https://your-production-api.com/api';

// Disable withCredentials for mobile - causes issues with wildcard origins
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false, // Disable for mobile compatibility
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

  // Update post
  updatePost: async (id: number, data: UpdatePostData) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    // For Laravel, we need to send _method=PUT for FormData support
    formData.append('_method', 'PUT');

    if (data.image) {
      formData.append('image', {
        uri: data.image.uri,
        name: data.image.name || 'post.jpg',
        type: data.image.type || 'image/jpeg',
      } as any);
    }

    const response = await authApi.post(`/posts/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default api;