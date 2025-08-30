#!/bin/bash

echo "🚀 启动数据管理系统"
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

# 获取本机IP地址
get_local_ip() {
    echo -e "${BLUE}🔍 正在检测网络接口...${NC}"
    
    # 方法1: 使用ip route获取默认路由的源IP
    if command -v ip &> /dev/null; then
        LOCAL_IP=$(ip route get 8.8.8.8 2>/dev/null | grep -oP 'src \K\S+')
    fi
    
    # 方法2: 使用hostname -I
    if [ -z "$LOCAL_IP" ] && command -v hostname &> /dev/null; then
        LOCAL_IP=$(hostname -I | awk '{print $1}' 2>/dev/null)
    fi
    
    # 方法3: 从ip addr获取第一个非127.0.0.1的IP
    if [ -z "$LOCAL_IP" ] && command -v ip &> /dev/null; then
        LOCAL_IP=$(ip addr show | grep -E "inet [0-9]" | grep -v "127.0.0.1" | head -1 | awk '{print $2}' | cut -d'/' -f1)
    fi
    
    # 方法4: 使用ifconfig
    if [ -z "$LOCAL_IP" ] && command -v ifconfig &> /dev/null; then
        LOCAL_IP=$(ifconfig | grep -Eo 'inet (addr:)?([0-9]*\.){3}[0-9]*' | grep -Eo '([0-9]*\.){3}[0-9]*' | grep -v '127.0.0.1' | head -1)
    fi
    
    # 如果还是没有获取到IP，使用localhost
    if [ -z "$LOCAL_IP" ]; then
        LOCAL_IP="localhost"
        echo -e "${YELLOW}⚠️  无法获取本机IP，使用localhost${NC}"
    else
        echo -e "${GREEN}✅ 检测到WSL2 IP: $LOCAL_IP${NC}"
    fi
    
    # 检测是否在WSL2环境中
    if grep -q microsoft /proc/version 2>/dev/null; then
        echo -e "${BLUE}🖥️  检测到WSL2环境${NC}"
        # 尝试获取Windows主机IP（通过默认网关）
        WINDOWS_IP=$(ip route show default | awk '/default/ {print $3}' | head -1 2>/dev/null)
        if [ ! -z "$WINDOWS_IP" ] && [ "$WINDOWS_IP" != "0.0.0.0" ]; then
            echo -e "${GREEN}✅ Windows主机IP: $WINDOWS_IP${NC}"
        else
            echo -e "${YELLOW}⚠️  无法自动检测Windows主机IP${NC}"
            WINDOWS_IP=""
        fi
    fi
}

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js 未安装，请先安装 Node.js 16+ 版本${NC}"
    exit 1
fi

# 函数：检查端口占用并杀死进程
kill_port() {
    local port=$1
    local service_name=$2
    
    echo -e "${BLUE}🔍 检查端口 $port 占用情况...${NC}"
    
    # 使用 lsof 查找占用端口的进程
    if command -v lsof &> /dev/null; then
        local pid=$(lsof -ti:$port)
        if [ ! -z "$pid" ]; then
            echo -e "${YELLOW}⚠️  端口 $port 被进程占用 (PID: $pid)${NC}"
            echo -e "${YELLOW}🔧 正在杀死 $service_name 相关进程...${NC}"
            kill -9 $pid 2>/dev/null
            sleep 2
            echo -e "${GREEN}✅ 端口 $port 已释放${NC}"
        else
            echo -e "${GREEN}✅ 端口 $port 未被占用${NC}"
        fi
    # 备用方法：使用 ss 命令
    elif command -v ss &> /dev/null; then
        if ss -tlnp | grep -q ":$port "; then
            echo -e "${YELLOW}⚠️  端口 $port 被占用${NC}"
            # 尝试通过进程名杀死
            if [ "$service_name" == "后端" ]; then
                pkill -f "node.*server\.js" 2>/dev/null
                pkill -f "nodemon.*server\.js" 2>/dev/null
            elif [ "$service_name" == "前端" ]; then
                pkill -f "react-scripts" 2>/dev/null
                pkill -f "webpack-dev-server" 2>/dev/null
            fi
            sleep 2
            echo -e "${GREEN}✅ 尝试释放端口 $port${NC}"
        else
            echo -e "${GREEN}✅ 端口 $port 未被占用${NC}"
        fi
    # 最后备用：使用 netstat
    elif command -v netstat &> /dev/null; then
        if netstat -tlnp 2>/dev/null | grep -q ":$port "; then
            echo -e "${YELLOW}⚠️  端口 $port 被占用${NC}"
            if [ "$service_name" == "后端" ]; then
                pkill -f "node.*server\.js" 2>/dev/null
                pkill -f "nodemon.*server\.js" 2>/dev/null
            elif [ "$service_name" == "前端" ]; then
                pkill -f "react-scripts" 2>/dev/null
                pkill -f "webpack-dev-server" 2>/dev/null
            fi
            sleep 2
            echo -e "${GREEN}✅ 尝试释放端口 $port${NC}"
        else
            echo -e "${GREEN}✅ 端口 $port 未被占用${NC}"
        fi
    else
        echo -e "${YELLOW}⚠️  无法检查端口占用，尝试杀死可能的进程...${NC}"
        if [ "$service_name" == "后端" ]; then
            pkill -f "node.*server\.js" 2>/dev/null
            pkill -f "nodemon.*server\.js" 2>/dev/null
        elif [ "$service_name" == "前端" ]; then
            pkill -f "react-scripts" 2>/dev/null
            pkill -f "webpack-dev-server" 2>/dev/null
        fi
        sleep 1
    fi
}

# 清理端口占用
echo -e "${BLUE}🧹 清理端口占用...${NC}"
kill_port $BACKEND_PORT "后端"
kill_port $FRONTEND_PORT "前端"

# 检查MongoDB是否运行（如果使用Docker）
if command -v docker &> /dev/null; then
    echo -e "${BLUE}📦 启动 MongoDB (Docker)...${NC}"
    docker-compose up -d mongodb
    sleep 5
else
    echo -e "${YELLOW}⚠️  请确保 MongoDB 已安装并运行在 localhost:27017${NC}"
fi

# 安装后端依赖
echo -e "${BLUE}📦 安装后端依赖...${NC}"
cd backend
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⏳ 首次运行，正在安装后端依赖...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ 后端依赖安装失败${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ 后端依赖已存在${NC}"
fi

# 启动后端服务
echo -e "${BLUE}🔧 启动后端服务...${NC}"
npm run dev &
BACKEND_PID=$!
echo -e "${GREEN}✅ 后端服务已启动 (PID: $BACKEND_PID)${NC}"

# 等待后端启动
echo -e "${BLUE}⏳ 等待后端服务启动...${NC}"
sleep 3

# 检查后端是否成功启动
if kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${GREEN}✅ 后端服务运行正常${NC}"
else
    echo -e "${RED}❌ 后端服务启动失败${NC}"
    exit 1
fi

cd ../frontend

# 安装前端依赖
echo -e "${BLUE}📦 安装前端依赖...${NC}"
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⏳ 首次运行，正在安装前端依赖...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ 前端依赖安装失败${NC}"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
else
    echo -e "${GREEN}✅ 前端依赖已存在${NC}"
fi

# 启动前端开发服务器（绑定所有网络接口）
echo -e "${BLUE}🎨 启动前端开发服务器...${NC}"
HOST=0.0.0.0 npm start &
FRONTEND_PID=$!
echo -e "${GREEN}✅ 前端服务已启动 (PID: $FRONTEND_PID)${NC}"

# 获取本机IP
get_local_ip

echo ""
echo -e "${GREEN}🎉 系统启动完成！${NC}"
echo -e "${GREEN}===================${NC}"
echo -e "${BLUE}💻 本机访问:${NC}"
echo -e "   ${GREEN}前端地址: http://localhost:$FRONTEND_PORT${NC}"
echo -e "   ${GREEN}后端地址: http://localhost:$BACKEND_PORT${NC}"
echo ""
if grep -q microsoft /proc/version 2>/dev/null; then
    # WSL2环境
    echo -e "${BLUE}📱 手机访问 (WSL2环境):${NC}"
    if [ ! -z "$WINDOWS_IP" ]; then
        echo -e "${GREEN}✅ 推荐方式 - 通过Windows主机访问:${NC}"
        echo -e "   ${GREEN}前端地址: http://$WINDOWS_IP:$FRONTEND_PORT${NC}"
        echo -e "   ${GREEN}后端地址: http://$WINDOWS_IP:$BACKEND_PORT${NC}"
        echo ""
        echo -e "${YELLOW}📲 手机访问步骤:${NC}"
        echo -e "${BLUE}   1. ${NC}确保手机和电脑在同一WiFi网络"
        echo -e "${BLUE}   2. ${NC}手机浏览器输入: ${GREEN}http://$WINDOWS_IP:$FRONTEND_PORT${NC}"
        echo -e "${BLUE}   3. ${NC}如果手机无法访问，按顺序执行以下步骤:"
        echo ""
        echo -e "${YELLOW}   步骤1: 配置Windows端口转发 (PowerShell管理员):${NC}"
        echo -e "${GREEN}   netsh interface portproxy add v4tov4 listenport=$FRONTEND_PORT listenaddress=0.0.0.0 connectport=$FRONTEND_PORT connectaddress=$LOCAL_IP${NC}"
        echo -e "${GREEN}   netsh interface portproxy add v4tov4 listenport=$BACKEND_PORT listenaddress=0.0.0.0 connectport=$BACKEND_PORT connectaddress=$LOCAL_IP${NC}"
        echo ""
        echo -e "${YELLOW}   步骤2: 配置Windows防火墙规则 (PowerShell管理员):${NC}"
        echo -e "${GREEN}   New-NetFirewallRule -DisplayName \"WSL2-Frontend\" -Direction Inbound -Protocol TCP -LocalPort $FRONTEND_PORT -Action Allow${NC}"
        echo -e "${GREEN}   New-NetFirewallRule -DisplayName \"WSL2-Backend\" -Direction Inbound -Protocol TCP -LocalPort $BACKEND_PORT -Action Allow${NC}"
        echo ""
        echo -e "${YELLOW}   步骤3: 或者临时关闭Windows防火墙测试${NC}"
    else
        echo -e "${YELLOW}⚠️  建议手机访问地址（需要端口转发）:${NC}"
        echo -e "   ${GREEN}前端地址: http://192.168.1.11:$FRONTEND_PORT${NC}"
        echo -e "   ${GREEN}后端地址: http://192.168.1.11:$BACKEND_PORT${NC}"
        echo ""
        echo -e "${YELLOW}📲 配置端口转发 (Windows PowerShell管理员):${NC}"
        echo -e "${GREEN}   netsh interface portproxy add v4tov4 listenport=$FRONTEND_PORT listenaddress=0.0.0.0 connectport=$FRONTEND_PORT connectaddress=$LOCAL_IP${NC}"
        echo -e "${GREEN}   netsh interface portproxy add v4tov4 listenport=$BACKEND_PORT listenaddress=0.0.0.0 connectport=$BACKEND_PORT connectaddress=$LOCAL_IP${NC}"
    fi
elif [ "$LOCAL_IP" != "localhost" ]; then
    # 普通Linux环境
    echo -e "${BLUE}📱 手机/其他设备访问:${NC}"
    echo -e "   ${GREEN}前端地址: http://$LOCAL_IP:$FRONTEND_PORT${NC}"
    echo -e "   ${GREEN}后端地址: http://$LOCAL_IP:$BACKEND_PORT${NC}"
    echo ""
    echo -e "${YELLOW}📲 手机访问说明:${NC}"
    echo -e "${BLUE}   1. ${NC}确保手机和电脑在同一网络"
    echo -e "${BLUE}   2. ${NC}手机浏览器输入: ${GREEN}http://$LOCAL_IP:$FRONTEND_PORT${NC}"
    echo -e "${BLUE}   3. ${NC}如果无法访问，请检查防火墙设置"
else
    echo -e "${YELLOW}⚠️  未能检测到网络IP，手机访问可能不可用${NC}"
    echo -e "${BLUE}💡 ${NC}请手动查看本机IP: ipconfig (Windows) 或 ifconfig (Linux/Mac)"
fi
echo ""
echo -e "${YELLOW}📝 默认管理员账户:${NC}"
echo -e "${BLUE}   用户名: ${NC}admin"
echo -e "${BLUE}   密码: ${NC}admin123456"
echo ""
echo -e "${YELLOW}🔧 管理命令:${NC}"
echo -e "${BLUE}   创建管理员: ${NC}cd backend && npm run create-admin"
echo -e "${BLUE}   停止服务: ${NC}按 Ctrl+C"
echo ""

# 清理函数
cleanup() {
    echo ""
    echo -e "${YELLOW}🛑 正在停止服务...${NC}"
    
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        echo -e "${GREEN}✅ 后端服务已停止${NC}"
    fi
    
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
        echo -e "${GREEN}✅ 前端服务已停止${NC}"
    fi
    
    # 额外清理可能残留的进程
    pkill -f "nodemon.*server\.js" 2>/dev/null
    pkill -f "react-scripts" 2>/dev/null
    
    echo -e "${GREEN}🎯 服务已完全停止${NC}"
    exit 0
}

# 等待用户中断
trap cleanup INT TERM

# 持续监控服务状态
while true; do
    sleep 5
    
    # 检查后端服务
    if ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo -e "${RED}❌ 后端服务意外停止${NC}"
        cleanup
    fi
    
    # 检查前端服务
    if ! kill -0 $FRONTEND_PID 2>/dev/null; then
        echo -e "${RED}❌ 前端服务意外停止${NC}"
        cleanup
    fi
done