#!/bin/bash

echo "🚀 自动安装MongoDB Community Edition"
echo "===================================="

# 检查权限
if [ "$EUID" -eq 0 ]; then
    echo "⚠️  请不要以root身份运行此脚本"
    echo "请直接运行: ./install-mongodb.sh"
    exit 1
fi

echo "📦 第1步: 更新系统并安装必要工具..."
sudo apt update
sudo apt install -y wget curl gnupg2 software-properties-common apt-transport-https ca-certificates lsb-release

echo ""
echo "🔑 第2步: 添加MongoDB官方GPG密钥..."
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

echo ""
echo "📋 第3步: 添加MongoDB官方软件源..."
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

echo ""
echo "🔄 第4步: 更新包列表..."
sudo apt update

echo ""
echo "💾 第5步: 安装MongoDB Community Edition..."
sudo apt install -y mongodb-org

echo ""
echo "🔧 第6步: 启动MongoDB服务..."
sudo systemctl start mongod
sudo systemctl enable mongod

echo ""
echo "✅ 第7步: 验证安装..."
sleep 3
sudo systemctl status mongod --no-pager

echo ""
echo "🎉 MongoDB安装完成!"
echo "端口: 27017"
echo "配置文件: /etc/mongod.conf"
echo "日志文件: /var/log/mongodb/mongod.log"
echo "数据目录: /var/lib/mongodb"