#!/bin/bash
# YouTube 视频总结工具 - 服务器部署脚本
# 在服务器上运行此脚本

echo "🚀 开始部署 YouTube 视频总结工具..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 项目目录
PROJECT_DIR="/www/wwwroot/youtube-summarizer"
BACKEND_DIR="$PROJECT_DIR/backend"

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}请使用 root 用户运行此脚本${NC}"
    echo "使用命令: sudo bash deploy_scripts.sh"
    exit 1
fi

echo -e "${GREEN}✓ Root 权限检查通过${NC}"

# 1. 更新系统
echo -e "${YELLOW}📦 更新系统包...${NC}"
apt update && apt upgrade -y

# 2. 安装必要软件
echo -e "${YELLOW}📦 安装必要软件...${NC}"
apt install -y python3 python3-pip python3-venv git curl wget

# 3. 检查项目目录
if [ ! -d "$PROJECT_DIR" ]; then
    echo -e "${RED}✗ 项目目录不存在: $PROJECT_DIR${NC}"
    echo "请先上传项目文件到服务器"
    exit 1
fi

echo -e "${GREEN}✓ 项目目录存在${NC}"

# 4. 安装后端依赖
echo -e "${YELLOW}🐍 安装后端依赖...${NC}"
cd $BACKEND_DIR

# 创建虚拟环境
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo -e "${GREEN}✓ 虚拟环境创建成功${NC}"
fi

# 激活虚拟环境并安装依赖
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

echo -e "${GREEN}✓ 后端依赖安装完成${NC}"

# 5. 检查环境变量
if [ ! -f "$BACKEND_DIR/.env" ]; then
    echo -e "${YELLOW}⚠️  未找到 .env 文件${NC}"
    echo "请创建 .env 文件并填入以下内容:"
    echo ""
    echo "YOUTUBE_API_KEY=你的YouTube_API_Key"
    echo "GEMINI_API_KEY=你的Gemini_API_Key"
    echo "GEMINI_API_BASE_URL=https://api.apimart.ai/v1"
    echo "DATABASE_URL=sqlite+aiosqlite:///./youtube_summary.db"
    echo ""
    read -p "按回车键继续..."
fi

# 6. 安装 PM2
echo -e "${YELLOW}📦 安装 PM2...${NC}"
if ! command -v pm2 &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
    npm install -g pm2
    echo -e "${GREEN}✓ PM2 安装完成${NC}"
else
    echo -e "${GREEN}✓ PM2 已安装${NC}"
fi

# 7. 启动后端服务
echo -e "${YELLOW}🚀 启动后端服务...${NC}"
cd $BACKEND_DIR

# 停止旧进程
pm2 delete youtube-backend 2>/dev/null || true

# 启动新进程
pm2 start main.py --name youtube-backend --interpreter python3
pm2 save
pm2 startup

echo -e "${GREEN}✓ 后端服务启动成功${NC}"

# 8. 显示服务状态
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 部署完成!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "服务状态:"
pm2 status
echo ""
echo "查看日志: pm2 logs youtube-backend"
echo "重启服务: pm2 restart youtube-backend"
echo "停止服务: pm2 stop youtube-backend"
echo ""
echo -e "${YELLOW}下一步:${NC}"
echo "1. 在宝塔面板创建网站"
echo "2. 配置 Nginx 反向代理"
echo "3. 上传前端文件到网站目录"
echo "4. 访问你的网站测试"
echo ""
echo -e "${GREEN}祝你使用愉快! 🚀${NC}"
