#!/bin/bash

echo "🔧 MongoDB Community Edition 安装脚本"
echo "===================================="

echo "📋 请在新终端中按顺序执行以下命令:"
echo ""

echo "1️⃣ 更新系统并安装必要工具:"
echo "sudo apt update"
echo "sudo apt install -y wget curl gnupg2 software-properties-common apt-transport-https ca-certificates lsb-release"
echo ""

echo "2️⃣ 添加MongoDB官方GPG密钥:"
echo "curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor"
echo ""

echo "3️⃣ 添加MongoDB官方软件源:"
echo "echo \"deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse\" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list"
echo ""

echo "4️⃣ 更新包列表:"
echo "sudo apt update"
echo ""

echo "5️⃣ 安装MongoDB:"
echo "sudo apt install -y mongodb-org"
echo ""

echo "6️⃣ 启动MongoDB服务:"
echo "sudo systemctl start mongod"
echo "sudo systemctl enable mongod"
echo ""

echo "7️⃣ 验证安装:"
echo "sudo systemctl status mongod"
echo ""

echo "⚡ 或者使用一键执行脚本:"
echo "./install-mongodb.sh"