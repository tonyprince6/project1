#!/bin/bash

echo "🚀 为Ubuntu 24.04 (noble) 安装MongoDB"
echo "===================================="

# 更新系统
echo "📦 更新系统..."
apt update

# 安装必要的依赖
echo "📋 安装依赖工具..."
apt install -y wget curl gnupg2 software-properties-common apt-transport-https ca-certificates

# 添加MongoDB 7.0 GPG密钥
echo "🔑 添加MongoDB官方GPG密钥..."
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# 为Ubuntu 24.04 (noble) 添加正确的软件源
echo "📋 添加MongoDB软件源..."
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# 更新包索引
echo "🔄 更新包索引..."
apt update

# 安装MongoDB
echo "💾 安装MongoDB Community Edition..."
apt install -y mongodb-org

# 启动MongoDB服务
echo "🔧 启动MongoDB服务..."
systemctl start mongod
systemctl enable mongod

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 5

# 验证安装
echo "✅ 验证安装..."
systemctl status mongod --no-pager

echo ""
echo "🎉 MongoDB安装完成!"
echo "端口: 27017"
echo "状态检查: systemctl status mongod"
echo "重启服务: systemctl restart mongod"