import React, { useState, useRef, useEffect } from 'react';

const ColumnFilter = ({ 
  type, 
  title, 
  onFilter, 
  currentFilter,
  data = [] // 用于生成选项的数据
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filterValue, setFilterValue] = useState(currentFilter || {});
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (isOpen) {
        setIsOpen(false);
      }
    };

    const handleResize = () => {
      if (isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  const handleApplyFilter = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    console.log('筛选被应用:', filterValue);
    onFilter(filterValue);
    setIsOpen(false);
  };

  const handleResetFilter = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setFilterValue({});
    onFilter({});
    setIsOpen(false);
  };

  const formatNumber = (value) => {
    if (!value) return '';
    return new Intl.NumberFormat('zh-CN').format(value);
  };

  const renderAmountFilter = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">金额范围</label>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2 text-gray-500 text-sm">¥</span>
              <input
                type="number"
                placeholder="最小金额"
                value={filterValue.minAmount || ''}
                onChange={(e) => setFilterValue(prev => ({ ...prev, minAmount: e.target.value }))}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                min="0"
                step="0.01"
              />
            </div>
            <span className="text-gray-400 font-medium">至</span>
            <div className="relative flex-1">
              <span className="absolute left-3 top-2 text-gray-500 text-sm">¥</span>
              <input
                type="number"
                placeholder="最大金额"
                value={filterValue.maxAmount || ''}
                onChange={(e) => setFilterValue(prev => ({ ...prev, maxAmount: e.target.value }))}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          
          {/* 当前筛选条件显示 */}
          {(filterValue.minAmount || filterValue.maxAmount) && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-2">
              <div className="text-xs text-blue-800">
                当前筛选: ¥{formatNumber(filterValue.minAmount) || '0'} - ¥{formatNumber(filterValue.maxAmount) || '无限制'}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* 快速选择预设金额范围 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">快速筛选</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setFilterValue({ minAmount: '', maxAmount: '10000' });
            }}
            className="px-3 py-2 text-xs bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors border border-blue-200"
          >
            ≤ 1万元
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setFilterValue({ minAmount: '10000', maxAmount: '100000' });
            }}
            className="px-3 py-2 text-xs bg-green-50 text-green-700 rounded-md hover:bg-green-100 transition-colors border border-green-200"
          >
            1万-10万元
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setFilterValue({ minAmount: '100000', maxAmount: '1000000' });
            }}
            className="px-3 py-2 text-xs bg-orange-50 text-orange-700 rounded-md hover:bg-orange-100 transition-colors border border-orange-200"
          >
            10万-100万元
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setFilterValue({ minAmount: '1000000', maxAmount: '' });
            }}
            className="px-3 py-2 text-xs bg-purple-50 text-purple-700 rounded-md hover:bg-purple-100 transition-colors border border-purple-200"
          >
            ≥ 100万元
          </button>
        </div>
      </div>
    </div>
  );

  const renderStatusFilter = () => (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">还款状态筛选</label>
      
      {/* 状态选择按钮 */}
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setFilterValue({});
          }}
          className={`px-3 py-2 text-sm rounded-md transition-colors border ${
            !filterValue.isRepaid && filterValue.isRepaid !== 'true' && filterValue.isRepaid !== 'false'
              ? 'bg-blue-100 text-blue-700 border-blue-300'
              : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
          }`}
        >
          📋 显示全部状态
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setFilterValue({ isRepaid: 'true' });
          }}
          className={`px-3 py-2 text-sm rounded-md transition-colors border ${
            filterValue.isRepaid === 'true'
              ? 'bg-green-100 text-green-700 border-green-300'
              : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
          }`}
        >
          ✅ 仅显示已还款
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setFilterValue({ isRepaid: 'false' });
          }}
          className={`px-3 py-2 text-sm rounded-md transition-colors border ${
            filterValue.isRepaid === 'false'
              ? 'bg-red-100 text-red-700 border-red-300'
              : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
          }`}
        >
          ❌ 仅显示未还款
        </button>
      </div>
      
      {/* 当前筛选条件显示 */}
      {filterValue.isRepaid && (
        <div className={`border rounded-md p-2 ${
          filterValue.isRepaid === 'true' 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className={`text-xs ${
            filterValue.isRepaid === 'true' ? 'text-green-800' : 'text-red-800'
          }`}>
            当前筛选: {filterValue.isRepaid === 'true' ? '已还款' : '未还款'}
          </div>
        </div>
      )}
    </div>
  );

  const getActiveFilterCount = () => {
    if (type === 'amount') {
      return (filterValue.minAmount || filterValue.maxAmount) ? 1 : 0;
    } else if (type === 'status') {
      return filterValue.isRepaid ? 1 : 0;
    }
    return 0;
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => {
            console.log('筛选按钮被点击:', !isOpen);
            setIsOpen(!isOpen);
          }}
          className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded transition-colors ${
            getActiveFilterCount() > 0
              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
          </svg>
          筛选
          {getActiveFilterCount() > 0 && (
            <span className="ml-1 bg-blue-600 text-white rounded-full px-1.5 py-0.5 text-xs leading-none">
              {getActiveFilterCount()}
            </span>
          )}
        </button>
      </div>

      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-10 z-50000"
            onClick={() => setIsOpen(false)}
          />
          
          {/* 筛选面板 */}
          <div 
            className={`fixed bg-white border border-gray-200 rounded-lg shadow-2xl p-4 ${
              type === 'amount' ? 'w-80' : 'w-64'
            }`}
            style={{
              top: Math.min(
                (dropdownRef.current?.getBoundingClientRect().bottom || 0) + 4,
                window.innerHeight - 400
              ),
              left: type === 'amount' 
                ? Math.max(4, Math.min(
                    dropdownRef.current?.getBoundingClientRect().left || 0,
                    window.innerWidth - (type === 'amount' ? 320 : 256) - 4
                  ))
                : 'auto',
              right: type === 'status' 
                ? Math.max(4, Math.min(
                    window.innerWidth - (dropdownRef.current?.getBoundingClientRect().right || window.innerWidth),
                    window.innerWidth - (type === 'amount' ? 320 : 256) - 4
                  ))
                : 'auto',
              maxHeight: 'calc(100vh - 100px)',
              overflowY: 'auto',
              zIndex: 50001
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-900 flex items-center">
                <span className="mr-2">
                  {type === 'amount' ? '💰' : '📊'}
                </span>
                {title}筛选
              </h3>
            </div>
            
            {type === 'amount' && renderAmountFilter()}
            {type === 'status' && renderStatusFilter()}
            
            <div className="flex justify-end space-x-2 mt-6 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleResetFilter}
                className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors font-medium"
              >
                重置
              </button>
              <button
                type="button"
                onClick={handleApplyFilter}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                应用筛选
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default ColumnFilter;