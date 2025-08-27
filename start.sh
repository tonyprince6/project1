#!/bin/bash

echo "🚀 启动数据管理系统"
echo "==================="

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 16+ 版本"
    exit 1
fi

# 检查MongoDB是否运行（如果使用Docker）
if command -v docker &> /dev/null; then
    echo "📦 启动 MongoDB (Docker)..."
    docker-compose up -d mongodb
    sleep 5
else
    echo "⚠️  请确保 MongoDB 已安装并运行在 localhost:27017"
fi

# 安装后端依赖
echo "📦 安装后端依赖..."
cd backend
if [ ! -d "node_modules" ]; then
    npm install
fi

# 启动后端服务
echo "🔧 启动后端服务..."
npm run dev &
BACKEND_PID=$!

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
echo "🔌 后端地址: http://localhost:5000"
echo ""
echo "按 Ctrl+C 停止服务"

# 等待用户中断
trap "echo '🛑 停止服务...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait