# 快速设置指南

## 📋 前置要求

- Python 3.8+
- Node.js 16+
- npm 或 yarn

## 🔧 配置步骤

### 1. 创建后端 .env 文件

在 `backend` 目录下创建 `.env` 文件:

```bash
cd backend
touch .env
```

### 2. 填入以下配置

将以下内容复制到 `backend/.env` 文件中:

```env
# YouTube API Key
YOUTUBE_API_KEY=AIzaSyASB7ulvDF_9BqfqNESgtTeMMdgdI5aDP0

# Gemini API 配置
GEMINI_API_KEY=sk-k0JWyfzxoJZ2EzhRXntmHV2jpPYjgpUwN5sPLKHrp0VzTbch
GEMINI_API_BASE_URL=https://api.apimart.ai/v1
GEMINI_MODEL=gemini-3-pro-preview

# 数据库配置
DATABASE_URL=sqlite+aiosqlite:///./youtube_summary.db

# 服务器配置
HOST=0.0.0.0
PORT=8000

# CORS 配置
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 3. 安装后端依赖

```bash
cd backend

# 创建虚拟环境
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate  # macOS/Linux
# 或
venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt
```

### 4. 安装前端依赖

```bash
cd ../frontend
npm install
```

### 5. 启动项目

**方式一: 使用启动脚本 (推荐)**

```bash
# 在项目根目录
chmod +x start.sh
./start.sh
```

**方式二: 手动启动**

终端 1 - 启动后端:
```bash
cd backend
source venv/bin/activate
python main.py
```

终端 2 - 启动前端:
```bash
cd frontend
npm run dev
```

### 6. 访问应用

- 前端界面: http://localhost:3000
- 后端 API: http://localhost:8000
- API 文档: http://localhost:8000/docs

## ✅ 验证安装

1. 打开浏览器访问 http://localhost:3000
2. 点击"热门视频"标签,应该能看到视频列表
3. 尝试总结一个视频,测试完整流程

## ⚠️ 常见问题

### 问题 1: 端口被占用

如果 8000 或 3000 端口被占用,可以修改:

- 后端端口: 修改 `backend/.env` 中的 `PORT`
- 前端端口: 修改 `frontend/vite.config.js` 中的 `server.port`

### 问题 2: Python 虚拟环境激活失败

确保使用正确的命令:
- macOS/Linux: `source venv/bin/activate`
- Windows: `venv\Scripts\activate`

### 问题 3: npm 安装依赖失败

尝试清除缓存:
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 🎉 完成!

现在你可以开始使用 YouTube 视频总结工具了!
