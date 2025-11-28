# ⚡ 快速启动指南

## 🎯 一键启动 (3 步完成)

### 步骤 1: 配置 API Keys

在 `backend` 目录下创建 `.env` 文件并添加以下内容:

```bash
cd backend
cat > .env << 'EOF'
YOUTUBE_API_KEY=AIzaSyASB7ulvDF_9BqfqNESgtTeMMdgdI5aDP0
GEMINI_API_KEY=sk-k0JWyfzxoJZ2EzhRXntmHV2jpPYjgpUwN5sPLKHrp0VzTbch
GEMINI_API_BASE_URL=https://api.apimart.ai/v1
DATABASE_URL=sqlite+aiosqlite:///./youtube_summary.db
EOF
cd ..
```

### 步骤 2: 安装依赖

```bash
# 安装后端依赖
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..

# 安装前端依赖
cd frontend
npm install
cd ..
```

### 步骤 3: 启动应用

```bash
# 给启动脚本添加执行权限
chmod +x start.sh

# 启动
./start.sh
```

## 🌐 访问应用

- **前端**: http://localhost:3000
- **后端 API**: http://localhost:8000
- **API 文档**: http://localhost:8000/docs

## 🎮 使用功能

### 1️⃣ 查看热门视频
- 打开应用后默认显示"热门视频"
- 选择不同地区查看该地区的热门视频
- 点击视频卡片可在新窗口打开 YouTube 视频

### 2️⃣ 总结视频
- 切换到"视频总结"标签
- 粘贴 YouTube 视频链接
- 点击"开始总结"
- 等待 AI 生成总结(通常需要 10-30 秒)

### 3️⃣ 查看历史
- 切换到"历史记录"标签
- 查看所有已总结的视频
- 可以删除不需要的记录

## 📝 测试视频链接

可以使用以下链接测试总结功能:

```
https://www.youtube.com/watch?v=dQw4w9WgXcQ
```

## 🛑 停止应用

按 `Ctrl + C` 停止所有服务

## 💡 提示

- 首次运行会自动创建 SQLite 数据库
- 总结结果会自动保存到数据库
- 相同视频再次总结时会直接返回缓存结果
