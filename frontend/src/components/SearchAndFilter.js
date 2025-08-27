import React, { useState } from 'react';

const SearchAndFilter = ({ onSearch }) => {
  const [search, setSearch] = useState('');
  const [isRepaid, setIsRepaid] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({
      search: search.trim(),
      isRepaid
    });
  };

  const handleReset = () => {
    setSearch('');
    setIsRepaid('');
    onSearch({
      search: '',
      isRepaid: ''
    });
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg mb-6">
      <form onSubmit={handleSubmit} className="space-y-4 md:space-y-0 md:flex md:items-end md:space-x-4">
        <div className="flex-1">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
            搜索关键字
          </label>
          <input
            type="text"
            id="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="输入姓名或电话号码"
          />
        </div>

        <div className="md:w-48">
          <label htmlFor="isRepaid" className="block text-sm font-medium text-gray-700 mb-1">
            还款状态
          </label>
          <select
            id="isRepaid"
            value={isRepaid}
            onChange={(e) => setIsRepaid(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全部</option>
            <option value="false">未还款</option>
            <option value="true">已还款</option>
          </select>
        </div>

        <div className="flex space-x-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            搜索
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            重置
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchAndFilter;