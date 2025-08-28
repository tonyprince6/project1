import React, { useState, useEffect } from 'react';
import DataTable from '../components/DataTable';
import AddDataModal from '../components/AddDataModal';
import EditDataModal from '../components/EditDataModal';
import FileUpload from '../components/FileUpload';
import SearchAndFilter from '../components/SearchAndFilter';
import { dataAPI } from '../services/api';

const DataManagement = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    pages: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    isRepaid: '',
    minAmount: '',
    maxAmount: ''
  });
  
  const [columnFilters, setColumnFilters] = useState({
    amount: {},
    status: {}
  });

  const fetchData = async (page = 1, searchParams = {}) => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        page,
        limit: pagination.pageSize,
        ...searchParams
      };

      console.log('前端发送的请求参数:', params);
      const response = await dataAPI.getData(params);
      
      if (response.data.success) {
        setData(response.data.data.items);
        setPagination(response.data.data.pagination);
      } else {
        throw new Error(response.data.message || '获取数据失败');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || '获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = (searchParams) => {
    setFilters(searchParams);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchData(1, searchParams);
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, current: page }));
    fetchData(page, filters);
  };

  const handleAdd = async (newData) => {
    try {
      setError('');
      const response = await dataAPI.createData(newData);
      
      if (response.data.success) {
        setSuccess('添加成功');
        setShowAddModal(false);
        fetchData(pagination.current, filters);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        throw new Error(response.data.message || '添加失败');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || '添加失败');
    }
  };

  const handleEdit = async (id, updatedData) => {
    try {
      setError('');
      const response = await dataAPI.updateData(id, updatedData);
      
      if (response.data.success) {
        setSuccess('修改成功');
        setShowEditModal(false);
        setEditingItem(null);
        fetchData(pagination.current, filters);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        throw new Error(response.data.message || '修改失败');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || '修改失败');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('确定要删除这条记录吗？')) {
      return;
    }

    try {
      setError('');
      const response = await dataAPI.deleteData(id);
      
      if (response.data.success) {
        setSuccess('删除成功');
        fetchData(pagination.current, filters);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        throw new Error(response.data.message || '删除失败');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || '删除失败');
    }
  };

  const handleFileUpload = async (file) => {
    try {
      setError('');
      const formData = new FormData();
      formData.append('excel', file);

      const response = await dataAPI.uploadExcel(formData);
      
      if (response.data.success) {
        setSuccess(response.data.message);
        fetchData(pagination.current, filters);
        setTimeout(() => setSuccess(''), 5000);
      } else {
        throw new Error(response.data.message || '上传失败');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || '上传失败');
    }
  };

  const handleExport = async () => {
    try {
      setError('');
      const response = await dataAPI.exportExcel();
      
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `数据导出_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setSuccess('导出成功');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || '导出失败');
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setShowEditModal(true);
  };

  const handleAmountFilter = (filter) => {
    console.log('金额筛选处理函数被调用:', filter);
    const newColumnFilters = { ...columnFilters, amount: filter };
    setColumnFilters(newColumnFilters);
    
    const searchParams = {
      ...filters,
      minAmount: filter.minAmount || '',
      maxAmount: filter.maxAmount || ''
    };
    
    console.log('发送的搜索参数:', searchParams);
    setFilters(searchParams);
    setPagination(prev => ({ ...prev, current: 1 }));
    
    // 清理掉空值，避免后端验证问题
    const cleanedParams = {};
    Object.keys(searchParams).forEach(key => {
      if (searchParams[key] !== '' && searchParams[key] !== undefined && searchParams[key] !== null) {
        cleanedParams[key] = searchParams[key];
      }
    });
    
    console.log('清理后的搜索参数:', cleanedParams);
    fetchData(1, cleanedParams);
  };

  const handleStatusFilter = (filter) => {
    console.log('状态筛选处理函数被调用:', filter);
    const newColumnFilters = { ...columnFilters, status: filter };
    setColumnFilters(newColumnFilters);
    
    const searchParams = {
      ...filters,
      isRepaid: filter.isRepaid || ''
    };
    
    console.log('发送的搜索参数:', searchParams);
    setFilters(searchParams);
    setPagination(prev => ({ ...prev, current: 1 }));
    
    // 清理掉空值，避免后端验证问题
    const cleanedParams = {};
    Object.keys(searchParams).forEach(key => {
      if (searchParams[key] !== '' && searchParams[key] !== undefined && searchParams[key] !== null) {
        cleanedParams[key] = searchParams[key];
      }
    });
    
    console.log('清理后的搜索参数:', cleanedParams);
    fetchData(1, cleanedParams);
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">{error}</div>
          <button
            onClick={() => setError('')}
            className="mt-2 text-sm text-red-600 hover:text-red-800"
          >
            关闭
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="text-green-800">{success}</div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div className="flex flex-wrap gap-3 mb-4 md:mb-0">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              新增数据
            </button>
            <button
              onClick={handleExport}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              导出Excel
            </button>
          </div>
          <FileUpload onUpload={handleFileUpload} />
        </div>

        <SearchAndFilter onSearch={handleSearch} />

        <DataTable
          data={data}
          loading={loading}
          pagination={pagination}
          onPageChange={handlePageChange}
          onEdit={openEditModal}
          onDelete={handleDelete}
          onAmountFilter={handleAmountFilter}
          onStatusFilter={handleStatusFilter}
          currentFilters={columnFilters}
        />
      </div>

      {showAddModal && (
        <AddDataModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAdd}
        />
      )}

      {showEditModal && editingItem && (
        <EditDataModal
          item={editingItem}
          onClose={() => {
            setShowEditModal(false);
            setEditingItem(null);
          }}
          onSubmit={handleEdit}
        />
      )}
    </div>
  );
};

export default DataManagement;