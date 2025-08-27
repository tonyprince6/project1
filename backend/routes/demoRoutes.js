const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// 检查数据库连接状态的中间件
const checkDBConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    console.log('数据库未连接，返回示例数据');
    return res.json({
      success: true,
      message: '⚠️ 数据库未连接，这是演示数据',
      data: {
        items: [
          {
            _id: '1',
            name: '张三',
            phone: '13800138000',
            amount: 5000,
            isRepaid: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            _id: '2', 
            name: '李四',
            phone: '13800138001',
            amount: 3000,
            isRepaid: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            _id: '3',
            name: '王五',
            phone: '13800138002', 
            amount: 8000,
            isRepaid: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ],
        pagination: {
          current: 1,
          pageSize: 10,
          total: 3,
          pages: 1
        }
      }
    });
  }
  next();
};

// 演示数据路由
router.get('/data', checkDBConnection, (req, res) => {
  // 如果到这里说明数据库已连接，使用原有逻辑
  res.status(503).json({
    success: false,
    message: '数据库服务不可用'
  });
});

router.post('/data', (req, res) => {
  res.status(503).json({
    success: false,
    message: '演示模式：请先连接数据库以使用完整功能'
  });
});

router.put('/data/:id', (req, res) => {
  res.status(503).json({
    success: false,
    message: '演示模式：请先连接数据库以使用完整功能'
  });
});

router.delete('/data/:id', (req, res) => {
  res.status(503).json({
    success: false,
    message: '演示模式：请先连接数据库以使���完整功能'
  });
});

router.post('/uploadExcel', (req, res) => {
  res.status(503).json({
    success: false,
    message: '演示模式：请先连接数据库以使用Excel导入功能'
  });
});

router.get('/exportExcel', (req, res) => {
  res.status(503).json({
    success: false,
    message: '演示模式：请先连接数据库以使用Excel导出功能'
  });
});

module.exports = router;