import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';
import { authAPI } from '../services/api';
import Alert from '../components/Alert';

const AuthPage = ({ onAuthSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleLogin = async (loginData) => {
    setIsLoading(true);
    try {
      const response = await authAPI.login(loginData);
      
      if (response.data.success) {
        const { user, token } = response.data.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        showAlert('success', '登录成功！');
        
        setTimeout(() => {
          onAuthSuccess({ user, token });
        }, 1000);
      }
    } catch (error) {
      const message = error.response?.data?.message || '登录失败，请稍后重试';
      showAlert('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* 品牌标识 */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl text-white font-bold">📊</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">数据管理系统</h2>
          <p className="mt-2 text-sm text-gray-600">
            支持Excel导入导出的Web数据管理平台
          </p>
        </div>

        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        )}
        
        <LoginForm
          onLogin={handleLogin}
          isLoading={isLoading}
        />

        {/* 底部信息 */}
        <div className="text-center text-xs text-gray-500">
          <p>安全登录 • 数据保护</p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;