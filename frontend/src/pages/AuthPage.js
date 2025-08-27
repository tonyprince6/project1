import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import { authAPI } from '../services/api';
import Alert from '../components/Alert';

const AuthPage = ({ onAuthSuccess }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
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

  const handleRegister = async (registerData) => {
    setIsLoading(true);
    try {
      const response = await authAPI.register(registerData);
      
      if (response.data.success) {
        const { user, token } = response.data.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        showAlert('success', '注册成功！');
        
        setTimeout(() => {
          onAuthSuccess({ user, token });
        }, 1000);
      }
    } catch (error) {
      const message = error.response?.data?.message || 
                     (error.response?.data?.errors?.length > 0 
                       ? error.response.data.errors[0].msg 
                       : '注册失败，请稍后重试');
      showAlert('error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const switchToLogin = () => setIsLoginMode(true);
  const switchToRegister = () => setIsLoginMode(false);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        )}
        
        {isLoginMode ? (
          <LoginForm
            onLogin={handleLogin}
            onSwitchToRegister={switchToRegister}
            isLoading={isLoading}
          />
        ) : (
          <RegisterForm
            onRegister={handleRegister}
            onSwitchToLogin={switchToLogin}
            isLoading={isLoading}
          />
        )}
      </div>
    </div>
  );
};

export default AuthPage;