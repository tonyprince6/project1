import React, { useState } from 'react';
import UserManagement from '../components/UserManagement';
import AdminProfile from '../components/AdminProfile';

const AdminPanel = ({ currentUser, onUserUpdate }) => {
  const [activeTab, setActiveTab] = useState('users');

  const tabs = [
    { id: 'users', name: '用户管理', icon: '👥', description: '管理系统用户账户' },
    { id: 'profile', name: '个人资料', icon: '👤', description: '管理个人信息和密码' }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">控制面板</h1>
        <p className="text-gray-600 mt-1">系统管理和配置</p>
      </div>

      {/* 标签页导航 */}
      <div className="bg-white rounded-lg shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <div className="text-left">
                  <div>{tab.name}</div>
                  <div className="text-xs text-gray-400 font-normal">{tab.description}</div>
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* 标签页内容 */}
      <div className="space-y-6">
        {activeTab === 'users' && (
          <UserManagement />
        )}
        
        {activeTab === 'profile' && (
          <AdminProfile 
            currentUser={currentUser} 
            onUserUpdate={onUserUpdate}
          />
        )}
      </div>
    </div>
  );
};

export default AdminPanel;