#!/bin/bash

echo "🚀 启动数据管理系统 (无Docker版本)"
echo "================================"

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 16+ 版本"
    exit 1
fi

echo "⚠️  MongoDB 选项:"
echo "1. 本地安装: sudo apt update && sudo apt install mongodb"  
echo "2. 云端MongoDB: 使用 MongoDB Atlas (推荐)"
echo "3. Docker Desktop: 需要在Windows上安装Docker Desktop并启用WSL集成"
echo ""

read -p "是否已经有可用的MongoDB? (y/N): " response
if [[ ! $response =~ ^([yY][eE][sS]|[yY])$ ]]; then
    echo ""
    echo "📋 请选择MongoDB解决方案:"
    echo "1. MongoDB Atlas (免费云端数据库): https://www.mongodb.com/atlas"
    echo "2. 本地安装MongoDB: sudo apt update && sudo apt install mongodb"
    echo "3. 配置Docker Desktop WSL集成"
    echo ""
    echo "配置完成后请修改 backend/.env 中的 MONGODB_URI"
    exit 1
fi

# 进入后端目录
cd backend

# 安装依赖
echo "📦 安装后端依赖..."
if [ ! -d "node_modules" ]; then
    npm install
fi

# 启动后端服务
echo "🔧 启动后端服务..."
npm run dev &
BACKEND_PID=$!

# 等待后端启动
sleep 3

# 进入前端目录  
cd ../frontend

# 安装前端依赖
echo "📦 安装前端依赖..."
if [ ! -d "node_modules" ]; then
    npm install
fi

# 启动前端开发服务器
echo "🎨 启动前端开发服务器..."
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ 系统启动完成！"
echo "🌐 前端地址: http://localhost:3000"
echo "🔌 ��端地址: http://localhost:5000" 
echo ""
echo "📋 如果后端连接数据库失败，请:"
echo "1. 确保MongoDB在运行"
echo "2. 检查 backend/.env 中的连接字符串"
echo ""
echo "按 Ctrl+C 停止服务"

# 等待用户中断
trap "echo '🛑 停止服务...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait