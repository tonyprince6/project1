# 数据管理系统

一个基于Web的数据管理系统，支持Excel文件导入导出、数据的增删改查以及搜索筛选功能。

## 技术栈

- **前端**: React + Tailwind CSS
- **后端**: Node.js + Express
- **数据库**: MongoDB

## 功能特性

- 📥 Excel文件上传和数据导入
- 📊 数据表格展示（支持分页）
- ✏️ 数据的增删改查操作
- 🔍 搜索和筛选功能
- 📤 数据导出为Excel文件
- 🎨 美观的用户界面
- 🔐 用户认证和权限管理
- 👤 管理员用户管理功能
- 💰 金额范围筛选
- 📊 还款状态筛选

## 项目结构

```
project1/
├── backend/          # 后端服务
├── frontend/         # 前端应用
└── README.md
```

## 数据模型

```json
{
  "name": "张三",
  "phone": "138xxxxxx", 
  "amount": 2000,
  "isRepaid": true
}
```

## 快速开始

### 🚀 一键启动（推荐）

使用自动化启动脚本，会自动检测并清理端口占用：

```bash
# 启动系统（自动清理端口占用）
./start.sh

# 停止系统
./stop.sh
```

启动脚本会自动：
- 🔍 检测端口5000和3000的占用情况
- 🧹 自动杀死占用进程
- 📦 安装所需依赖（首次运行时）
- 🔧 启动后端服务 (http://localhost:5000)
- 🎨 启动前端服务 (http://localhost:3000)
- 👀 持续监控服务状态

### 📋 默认管理员账户

```
用户名: admin
密码: admin123456
```

⚠️ **首次登录后请立即修改默认密码**

### 🔧 管理命令

```bash
# 创建管理员账户
cd backend && npm run create-admin

# 手动启动后端
cd backend && npm run dev

# 手动启动前端  
cd frontend && npm start
```

## API接口

### 认证相关
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/profile` - 获取用户信息  
- `PUT /api/auth/profile` - 更新个人资料
- `PUT /api/auth/password` - 修改密码
- `POST /api/auth/logout` - 退出登录

### 数据管理
- `GET /api/data` - 获取数据列表（支持分页、搜索、筛选）
- `POST /api/data` - 新增数据
- `PUT /api/data/:id` - 修改数据
- `DELETE /api/data/:id` - 删除数据
- `POST /api/uploadExcel` - 上传Excel文件
- `GET /api/exportExcel` - 导出Excel文件

### 管理员功能
- `GET /api/admin/users` - 获取用户列表
- `POST /api/admin/users` - 创建新用户
- `PUT /api/admin/users/:id` - 更新用户信息
- `DELETE /api/admin/users/:id` - 删除用户
- `PUT /api/admin/users/:id/password` - 重置用户密码

## 系统特色

### 🔐 安全特性
- JWT Token认证
- 密码哈希存储（bcrypt）
- 角色权限控制
- 自动token过期和刷新

### 💻 用户界面
- 响应式设计
- 侧边栏导航
- 现代化UI设计
- 实时筛选和搜索

### 📊 数据筛选
- 金额范围筛选（支持快速预设）
- 还款状态筛选  
- 姓名/电话搜索
- 分页展示

### 👥 用户管理
- 管理员可创建/删除用户
- 用户角色管理
- 密码重置功能
- 用户状态管理

## 环境要求

- Node.js 16+
- MongoDB 4.4+
- 现代浏览器

## 故障排除

### 端口占用问题
```bash
# 脚本会自动处理，或手动清理：
./stop.sh
```

### MongoDB连接问题
```bash
# 检查MongoDB是否运行
# Linux/Mac: sudo systemctl status mongod
# Windows: 检查服务管理器
```