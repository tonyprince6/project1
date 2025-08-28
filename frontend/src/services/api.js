import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
      return Promise.reject(new Error('认证失败，请重新登录'));
    }
    
    if (error.response?.status === 404) {
      return Promise.reject(new Error('请求的资源不存在'));
    }
    
    if (error.response?.status === 500) {
      return Promise.reject(new Error('服务器内部错误'));
    }
    
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('请求超时，请检查网络连接'));
    }
    
    if (!error.response) {
      return Promise.reject(new Error('网络连接失败，请检查服务器状态'));
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  
  register: (userData) => api.post('/auth/register', userData),
  
  getProfile: () => api.get('/auth/profile'),
  
  logout: () => api.post('/auth/logout'),
  
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  
  changePassword: (passwordData) => api.put('/auth/password', passwordData),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  
  createUser: (userData) => api.post('/admin/users', userData),
  
  updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData),
  
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  
  resetUserPassword: (id, passwordData) => api.put(`/admin/users/${id}/password`, passwordData),
};

export const dataAPI = {
  getData: (params = {}) => api.get('/data', { params }),
  
  createData: (data) => api.post('/data', data),
  
  updateData: (id, data) => api.put(`/data/${id}`, data),
  
  deleteData: (id) => api.delete(`/data/${id}`),
  
  uploadExcel: (formData) => api.post('/uploadExcel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  
  exportExcel: () => api.get('/exportExcel', {
    responseType: 'blob',
  }),
};

export default api;