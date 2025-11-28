# 🚀 快速开始 - 宝塔面板部署

## ⏱️ 预计时间: 30-60 分钟

---

## 第一步: 购买服务器 (5分钟)

### 阿里云 ECS 配置:
```
✅ 2核2GB 内存
✅ Ubuntu 22.04 系统
✅ 40GB 存储
✅ 1Mbps 带宽
💰 价格: ¥99/年
```

### ⚠️ 重要: 安全组开放端口
```
22, 80, 443, 8888
```

---

## 第二步: 安装宝塔面板 (10分钟)

### 1. SSH 登录
```bash
ssh root@你的服务器IP
```

### 2. 安装宝塔
```bash
wget -O install.sh https://download.bt.cn/install/install-ubuntu_6.0.sh && sudo bash install.sh ed8484bec
```

### 3. 记录信息
安装完成后保存:
- 面板地址
- 用户名
- 密码

---

## 第三步: 配置宝塔 (10分钟)

### 1. 登录面板
```
http://你的IP:8888/xxxxxxxx
```

### 2. 安装软件
在软件商店安装:
- ✅ Nginx 1.24
- ✅ PM2 管理器
- ✅ Python 项目管理器

---

## 第四步: 部署后端 (15分钟)

### 1. 上传代码
方式一: 使用宝塔文件管理器上传
方式二: 使用 Git 克隆

目标目录: `/www/wwwroot/youtube-summarizer`

### 2. 安装依赖
```bash
cd /www/wwwroot/youtube-summarizer/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. 配置环境变量
创建 `.env` 文件:
```env
YOUTUBE_API_KEY=你的Key
GEMINI_API_KEY=你的Key
GEMINI_API_BASE_URL=https://api.apimart.ai/v1
DATABASE_URL=sqlite+aiosqlite:///./youtube_summary.db
```

### 4. 启动服务
```bash
pm2 start main.py --name youtube-backend --interpreter python3
pm2 save
```

---

## 第五步: 部署前端 (10分钟)

### 1. 本地构建
```bash
cd frontend
npm run build
```

### 2. 上传文件
将 `dist` 文件夹上传到:
```
/www/wwwroot/youtube-summarizer/frontend/dist
```

### 3. 创建网站
宝塔面板 → 网站 → 添加站点
- 域名: 你的IP或域名
- 根目录: `/www/wwwroot/youtube-summarizer/frontend/dist`

### 4. 配置 Nginx
参考 `nginx.conf.template` 文件配置反向代理

---

## 第六步: 测试 (5分钟)

### 访问网站
```
http://你的服务器IP
```

### 测试功能
- ✅ 浏览热门视频
- ✅ 点击"AI 总结"
- ✅ 查看历史记录

---

## 🎉 完成!

你的应用已经上线了!

### 访问地址:
- 前端: `http://你的IP`
- 后端: `http://你的IP:8000`
- 宝塔: `http://你的IP:8888`

### 常用命令:
```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs youtube-backend

# 重启服务
pm2 restart youtube-backend

# 重启 Nginx
nginx -s reload
```

---

## 📚 详细文档

- 完整部署指南: `DEPLOY_BAOTA.md`
- 部署检查清单: `DEPLOY_CHECKLIST.md`
- Nginx 配置: `nginx.conf.template`

---

## 🆘 遇到问题?

1. 检查安全组端口是否开放
2. 查看 PM2 日志: `pm2 logs`
3. 查看 Nginx 错误日志
4. 参考完整文档
5. 联系我获取帮助

---

**祝你部署顺利! 🚀**
