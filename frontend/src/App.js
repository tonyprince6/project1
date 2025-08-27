import React from 'react';
import DataManagement from './pages/DataManagement';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">数据管理系统</h1>
          <p className="text-gray-600">支持Excel导入导出的Web数据管理平台</p>
        </header>
        <DataManagement />
      </div>
    </div>
  );
}

export default App;