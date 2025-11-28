# YouTube 视频总结工具

一个功能完整的 Web 应用,使用 YouTube Data API v3 获取视频数据,并通过 Gemini AI 对视频内容进行智能总结。

## ✨ 功能特性

- 🔥 **热门视频浏览** - 查看不同地区的 YouTube 热门视频
- 🤖 **AI 智能总结** - 使用 Gemini AI 自动总结视频内容
- 📝 **字幕提取** - 自动获取视频字幕(支持多语言)
- 💾 **历史记录** - 保存总结历史,方便查看
- 🎨 **现代化 UI** - 使用 React + TailwindCSS 打造的美观界面
- 📱 **响应式设计** - 完美适配各种设备

## 🛠️ 技术栈

### 后端
- **FastAPI** - 高性能 Python Web 框架
- **SQLAlchemy** - 数据库 ORM
- **YouTube Data API v3** - 获取视频数据
- **youtube-transcript-api** - 提取视频字幕
- **Gemini API** - AI 内容总结

### 前端
- **React 18** - UI 框架
- **Vite** - 构建工具
- **TailwindCSS** - CSS 框架
- **Lucide React** - 图标库
- **Axios** - HTTP 客户端
- **React Markdown** - Markdown 渲染

## 🚀 快速部署

### 方式一: GitHub 自动部署（推荐）⭐

**一次配置，终身受益！以后只需 `git push` 即可自动部署**

详细步骤请查看: **[一键部署指南.md](./一键部署指南.md)**

简要步骤:
1. 上传代码到 GitHub（5分钟）
2. 配置 GitHub Secrets（5分钟）
3. 服务器首次配置（15分钟）
4. 完成！以后只需 `git push`

### 方式二: 宝塔面板手动部署

详细步骤请查看: **[QUICK_START.md](./QUICK_START.md)**

---

## 📦 本地开发安装

### 1. 克隆项目

```bash
cd "油管+gemini"
```

### 2. 后端设置

```bash
cd backend

# 创建虚拟环境
python -m venv venv

# 激活虚拟环境
# macOS/Linux:
source venv/bin/activate
# Windows:
# venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件,填入你的 API Keys
```

**编辑 `.env` 文件:**

```env
YOUTUBE_API_KEY=你的YouTube_API_Key
GEMINI_API_KEY=你的Gemini_API_Key
GEMINI_API_BASE_URL=https://api.apimart.ai/v1
DATABASE_URL=sqlite+aiosqlite:///./youtube_summary.db
```

### 3. 前端设置

```bash
cd ../frontend

# 安装依赖
npm install
```

## 🚀 运行项目

### 启动后端服务器

```bash
cd backend
source venv/bin/activate  # 激活虚拟环境
python main.py
```

后端服务将运行在 `http://localhost:8000`

### 启动前端开发服务器

```bash
cd frontend
npm run dev
```

前端应用将运行在 `http://localhost:3000`

## 📖 API 文档

启动后端服务后,访问以下地址查看 API 文档:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🎯 主要 API 端点

### 获取热门视频
```
GET /api/trending?region_code=US&max_results=20
```

### 总结视频
```
POST /api/summarize
Body: {
  "video_url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

### 获取历史记录
```
GET /api/history?limit=50
```

### 删除历史记录
```
DELETE /api/history/{video_id}
```

## 📝 使用说明

1. **浏览热门视频**
   - 在"热门视频"标签页选择地区
   - 浏览当前热门的 YouTube 视频
   - 点击视频卡片可在新窗口打开视频

2. **总结视频**
   - 在"视频总结"标签页输入 YouTube 视频链接
   - 点击"开始总结"按钮
   - 等待 AI 处理并查看总结结果
   - 可以复制总结内容

3. **查看历史**
   - 在"历史记录"标签页查看所有已总结的视频
   - 可以删除不需要的记录

## 🔑 获取 API Keys

### YouTube Data API v3
1. 访问 [Google Cloud Console](https://console.cloud.google.com/)
2. 创建新项目或选择现有项目
3. 启用 YouTube Data API v3
4. 创建 API 凭据(API Key)

### Gemini API
根据你提供的信息,使用以下配置:
- API Key: `sk-k0JWyfzxoJZ2EzhRXntmHV2jpPYjgpUwN5sPLKHrp0VzTbch`
- Base URL: `https://docs.apimart.ai/`
- Model: `gemini-3-pro-preview`

## 📂 项目结构

```
油管+gemini/
├── backend/                 # 后端代码
│   ├── main.py             # FastAPI 主应用
│   ├── services/           # 服务层
│   │   ├── youtube_service.py    # YouTube API 服务
│   │   └── gemini_service.py     # Gemini API 服务
│   ├── database/           # 数据库层
│   │   └── db.py          # 数据库模型和操作
│   ├── requirements.txt    # Python 依赖
│   └── .env               # 环境变量配置
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/    # React 组件
│   │   │   ├── TrendingVideos.jsx
│   │   │   ├── VideoSummarizer.jsx
│   │   │   └── HistoryPanel.jsx
│   │   ├── App.jsx        # 主应用组件
│   │   ├── main.jsx       # 入口文件
│   │   └── index.css      # 全局样式
│   ├── package.json       # Node.js 依赖
│   └── vite.config.js     # Vite 配置
└── README.md              # 项目文档
```

## ⚠️ 注意事项

1. **API 配额限制**
   - YouTube Data API v3 有每日配额限制
   - 建议合理使用,避免超出配额

2. **字幕可用性**
   - 并非所有视频都有字幕
   - 优先获取中文字幕,其次英文,最后任何可用字幕

3. **数据库**
   - 默认使用 SQLite 数据库
   - 数据库文件位于 `backend/youtube_summary.db`

4. **CORS 配置**
   - 后端已配置 CORS,允许前端访问
   - 生产环境需要调整 CORS 设置

## 🐛 常见问题

### 1. 无法获取视频字幕
- 确认视频有可用的字幕
- 检查视频是否设置了地区限制

### 2. Gemini API 调用失败
- 检查 API Key 是否正确
- 确认 API 配额是否充足
- 查看网络连接是否正常

### 3. 前端无法连接后端
- 确认后端服务已启动
- 检查端口是否被占用
- 查看浏览器控制台错误信息

## 📄 许可证

MIT License

## 👨‍💻 开发者

如有问题或建议,欢迎提 Issue!
