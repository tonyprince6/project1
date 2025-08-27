#!/bin/bash

echo "🔍 MongoDB安装状态检测工具"
echo "========================="

# 检查MongoDB是否安装
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB已安装"
    mongod --version | head -n 1
else
    echo "❌ MongoDB未安装"
    echo "请执行: sudo apt install mongodb"
fi

echo ""

# 检查MongoDB服务状态
if systemctl is-active --quiet mongodb; then
    echo "✅ MongoDB服务正在运行"
elif systemctl is-enabled --quiet mongodb 2>/dev/null; then
    echo "⚠️  MongoDB服务已安装但未启动"
    echo "请执行: sudo systemctl start mongodb"
else
    echo "❌ MongoDB服务未安装"
fi

echo ""

# 检查端口占用
if ss -tlnp | grep -q :27017; then
    echo "✅ MongoDB正在监听端口27017"
    ss -tlnp | grep :27017
else
    echo "❌ 端口27017未被占用"
fi

echo ""

# 测试连接
if command -v mongosh &> /dev/null; then
    echo "测试MongoDB连接..."
    timeout 5 mongosh --eval "print('MongoDB连接成功')" 2>/dev/null && echo "✅ 连接测试成功" || echo "❌ 连接测试失败"
elif command -v mongo &> /dev/null; then
    echo "测试MongoDB连接..."
    timeout 5 mongo --eval "print('MongoDB连接成功')" 2>/dev/null && echo "✅ 连接测试成功" || echo "❌ 连接测试失败"
else
    echo "⚠️  MongoDB客户端未找到"
fi