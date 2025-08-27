import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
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