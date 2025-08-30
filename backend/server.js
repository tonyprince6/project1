const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB连接成功'))
  .catch(err => console.error('MongoDB连接失败:', err));

// 认证路由 - 不需要数据库连接状态检查
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 管理员路由 - 需要认证和管理员权限
const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// 根据数据库连接状态选择路由
// 延迟加载路由
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    // 数据库已连接，使用完整功能路由
    const dataRoutes = require('./routes/dataRoutes');
    dataRoutes(req, res, next);
  } else {
    // 数据库未连接，使用演示路由
    const demoRoutes = require('./routes/demoRoutes');
    demoRoutes(req, res, next);
  }
});

app.get('/', (req, res) => {
  res.json({ message: '数据管理系统API服务正在运行' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`本机访问: http://localhost:${PORT}`);
  // 尝试显示局域网IP
  const os = require('os');
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      if (interface.family === 'IPv4' && !interface.internal) {
        console.log(`局域网访问: http://${interface.address}:${PORT}`);
        break;
      }
    }
  }
});