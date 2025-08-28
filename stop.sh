#!/bin/bash

echo "🛑 停止数据管理系统"
echo "==================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 端口配置
BACKEND_PORT=5000
FRONTEND_PORT=3000

# 函数：检查并杀死端口占用的进程
kill_port_processes() {
    local port=$1
    local service_name=$2
    
    echo -e "${BLUE}🔍 检查端口 $port 占用情况...${NC}"
    
    # 使用 lsof 查找占用端口的进程
    if command -v lsof &> /dev/null; then
        local pids=$(lsof -ti:$port)
        if [ ! -z "$pids" ]; then
            echo -e "${YELLOW}⚠️  端口 $port 被以下进程占用: $pids${NC}"
            for pid in $pids; do
                kill -9 $pid 2>/dev/null
                echo -e "${GREEN}✅ 已杀死进程 $pid${NC}"
            done
        else
            echo -e "${GREEN}✅ 端口 $port 未被占用${NC}"
        fi
    else
        # 备用方法：直接杀死相关进程
        echo -e "${YELLOW}⚠️  使用进程名杀死 $service_name 进程...${NC}"
        if [ "$service_name" == "后端" ]; then
            pkill -f "node.*server\.js" 2>/dev/null
            pkill -f "nodemon.*server\.js" 2>/dev/null
        elif [ "$service_name" == "前端" ]; then
            pkill -f "react-scripts" 2>/dev/null
            pkill -f "webpack-dev-server" 2>/dev/null
        fi
    fi
}

# 停止后端服务
echo -e "${BLUE}🔧 停止后端服务...${NC}"
kill_port_processes $BACKEND_PORT "后端"

# 停止前端服务  
echo -e "${BLUE}🎨 停止前端服务...${NC}"
kill_port_processes $FRONTEND_PORT "前端"

# 额外清理
echo -e "${BLUE}🧹 清理残留进程...${NC}"
pkill -f "nodemon" 2>/dev/null
pkill -f "react-scripts" 2>/dev/null
pkill -f "webpack-dev-server" 2>/dev/null

# 等待进程完全停止
sleep 2

echo ""
echo -e "${GREEN}🎯 数据管理系统已完全停止${NC}"
echo -e "${BLUE}📝 重新启动请运行: ${NC}./start.sh"
echo ""