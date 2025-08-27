# 部署指南

## 本地开发环境

### 前置要求
- Node.js 16+ 
- MongoDB 或 Docker
- Git

### 快速启动
```bash
# 克隆代码
git clone <repository-url>
cd project1

# 使用一键启动脚本
./start.sh
```

### 手动启动

#### 1. 启动MongoDB
使用Docker：
```bash
docker-compose up -d mongodb
```

或使用本地MongoDB：
确保MongoDB运行在 `localhost:27017`

#### 2. 启动后端
```bash
cd backend
npm install
npm run dev
```

#### 3. 启动前端
```bash
cd frontend
npm install  
npm start
```

访问 http://localhost:3000

## 生产环境部署

### 使用Docker部署
```bash
# 构建并启动所有服务
docker-compose -f docker-compose.prod.yml up -d --build

# 查看日志
docker-compose -f docker-compose.prod.yml logs -f

# 停止服务
docker-compose -f docker-compose.prod.yml down
```

### 手动部署

#### 后端部署
```bash
cd backend
npm install --production
NODE_ENV=production node server.js
```

#### 前端部署
```bash
cd frontend
npm install
npm run build

# 使用任意Web服务器托管build目录
# 例如使用nginx、Apache等
```

## 环境变量配置

### 后端环境变量 (.env)
```
PORT=5000
MONGODB_URI=mongodb://admin:password@localhost:27017/datamanagement?authSource=admin
NODE_ENV=development
```

### 前端环境变量 (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## API文档

### 数据管理接口

#### 获取数据列表
```
GET /api/data?page=1&limit=10&search=关键字&isRepaid=true
```

#### 新增数据
```
POST /api/data
Content-Type: application/json

{
  "name": "张三",
  "phone": "13800138000", 
  "amount": 1000,
  "isRepaid": false
}
```

#### 修改数据
```
PUT /api/data/:id
Content-Type: application/json

{
  "name": "张三",
  "phone": "13800138000",
  "amount": 1500, 
  "isRepaid": true
}
```

#### 删除数据
```
DELETE /api/data/:id
```

#### 上传Excel文件
```
POST /api/uploadExcel
Content-Type: multipart/form-data

excel: <file>
```

#### 导出Excel文件
```
GET /api/exportExcel
```

## 数据格式

### Excel导入格式
Excel文件应包含以下列：
- 姓名
- 电话  
- 金额
- 是否还款（是/否 或 true/false）

### 数据库字段
```json
{
  "_id": "ObjectId",
  "name": "String",
  "phone": "String", 
  "amount": "Number",
  "isRepaid": "Boolean",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## 故障排除

### 常见问题

1. **MongoDB连接失败**
   - 检查MongoDB是否已启动
   - 验证连接字符串是否正确
   - 检查防火墙设置

2. **前端无法连接后端**
   - 检查后端服务是否运行在正确端口
   - 验证CORS设置
   - 检查proxy配置

3. **Excel上传失败**
   - 检查文件格式是否为.xlsx或.xls
   - 确认文件大小不超过10MB
   - 验证Excel列名是否正确

4. **数据验证错误**
   - 手机号必须为11位数字且以1开头
   - 金额必须为非负数
   - 姓名不能为空且长度不超过50字符