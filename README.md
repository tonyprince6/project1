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

### 后端启动
```bash
cd backend
npm install
npm start
```

### 前端启动
```bash
cd frontend
npm install
npm start
```

## API接口

- `POST /uploadExcel` - 上传Excel文件
- `GET /data` - 获取数据列表
- `POST /data` - 新增数据
- `PUT /data/:id` - 修改数据
- `DELETE /data/:id` - 删除数据
- `GET /exportExcel` - 导出Excel文件