import React, { useState } from 'react';

const Sidebar = ({ user, currentView, onViewChange, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const menuItems = [
    {
      id: 'data',
      name: '数据管理',
      icon: '📊',
      description: '管理系统数据'
    },
    ...(user?.role === 'admin' ? [{
      id: 'admin',
      name: '控制面板',
      icon: '⚙️',
      description: '系统管理功能'
    }] : [])
  ];

  const handleMenuClick = (viewId) => {
    onViewChange(viewId);
    // 在移动端点击菜单后关闭侧边栏
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* 移动端菜单按钮 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 bg-blue-600 text-white p-2 rounded-lg shadow-lg"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>

      {/* 移动端遮罩层 */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-20"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 侧边栏 */}
      <div className={`
        bg-white shadow-lg h-screen fixed left-0 top-0 z-30 flex flex-col border-r border-gray-200 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:z-10
        w-72 md:w-64
      `}>
      {/* Logo/Title */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800">数据管理系统</h1>
        <p className="text-sm text-gray-500 mt-1">Web数据管理平台</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => handleMenuClick(item.id)}
                className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                  currentView === item.id
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <div>
                  <div className="font-medium">{item.name}</div>
                  <div className="text-xs text-gray-500">{item.description}</div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Info & Logout */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <span className="text-blue-600 font-semibold text-sm">
                {user?.username?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">{user?.username}</div>
              {user?.role === 'admin' && (
                <div className="text-xs text-purple-600 font-medium">管理员</div>
              )}
              {user?.role === 'user' && (
                <div className="text-xs text-green-600 font-medium">普通用户</div>
              )}
            </div>
          </div>
        </div>
        
        <button
          onClick={onLogout}
          className="w-full bg-red-50 text-red-700 px-3 py-2 rounded-md hover:bg-red-100 transition-colors text-sm font-medium"
        >
          退出登录
        </button>
      </div>
    </div>
    </>
  );
};

export default Sidebar;