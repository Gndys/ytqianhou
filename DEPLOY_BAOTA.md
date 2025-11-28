# 🎛️ 宝塔面板部署指南

## 📦 购买服务器配置

### 阿里云 ECS 配置
```
✅ 实例规格: ecs.e-c1m1.large (2核2GB)
✅ 镜像: Ubuntu 22.04 64位 (公共镜像)
✅ 系统盘: 40GB ESSD Entry
✅ 网络: 专有网络(默认)
✅ 带宽: 1Mbps
✅ 安全组: 开放端口 22, 80, 443, 8888
✅ 登录方式: 自定义密码
```

### 重要: 安全组配置
购买时或购买后,确保开放以下端口:
```
22   - SSH 登录
80   - HTTP 网站访问
443  - HTTPS 网站访问
8888 - 宝塔面板访问
8000 - 后端 API (可选)
```

---

## 🚀 第一步: 安装宝塔面板

### 1. SSH 登录服务器

#### macOS/Linux:
```bash
ssh root@你的服务器IP
# 输入购买时设置的密码
```

#### Windows:
- 下载 PuTTY 或使用 Windows Terminal
- 输入服务器IP和密码登录

### 2. 安装宝塔面板

登录后执行以下命令:

```bash
# Ubuntu/Debian 系统
wget -O install.sh https://download.bt.cn/install/install-ubuntu_6.0.sh && sudo bash install.sh ed8484bec
```

**安装时间: 约 5-10 分钟**

### 3. 记录宝塔信息

安装完成后会显示:
```
==================================================================
Congratulations! Installed successfully!
==================================================================
外网面板地址: http://你的IP:8888/xxxxxxxx
内网面板地址: http://172.x.x.x:8888/xxxxxxxx
username: xxxxxxxx
password: xxxxxxxx
If you cannot access the panel,
release the following panel port [8888] in the security group
==================================================================
```

**⚠️ 重要: 请保存这些信息!**

---

## 🌐 第二步: 登录宝塔面板

### 1. 浏览器访问
```
http://你的服务器IP:8888/xxxxxxxx
```

### 2. 首次登录
- 输入上面记录的用户名和密码
- 建议绑定宝塔账号(免费)
- 跳过推荐安装(我们手动选择)

### 3. 安装软件环境

点击 **软件商店**,安装以下软件:

#### 必装软件:
```
✅ Nginx 1.24 (编译安装)
✅ Python 项目管理器 (应用商店搜索)
✅ PM2 管理器 5.3 (进程守护)
```

#### 可选软件:
```
⭐ MySQL 5.7 (如果要用 MySQL)
⭐ phpMyAdmin (数据库管理)
⭐ Redis (缓存,可选)
```

**安装时间: 约 10-15 分钟**

---

## 📦 第三步: 上传项目文件

### 方法 1: 使用宝塔文件管理器(推荐)

1. **打包项目**
   在你的电脑上执行:
   ```bash
   cd /Users/gndys/Documents/编程开发/开发中ind/gemini3\ 测试/油管+gemini
   
   # 打包后端
   cd backend
   tar -czf backend.tar.gz *.py requirements.txt services/ database/ config.py
   
   # 打包前端(先构建)
   cd ../frontend
   npm run build
   cd dist
   tar -czf frontend.tar.gz *
   ```

2. **上传文件**
   - 宝塔面板 → 文件 → 创建目录 `/www/wwwroot/youtube-summarizer`
   - 点击上传 → 选择 `backend.tar.gz` 和 `frontend.tar.gz`
   - 解压文件

### 方法 2: 使用 Git (推荐)

1. **安装 Git**
   ```bash
   # SSH 登录服务器
   apt update
   apt install git -y
   ```

2. **克隆项目**
   ```bash
   cd /www/wwwroot
   git clone https://github.com/你的用户名/你的仓库.git youtube-summarizer
   ```

---

## 🐍 第四步: 配置后端

### 1. 创建 Python 项目

宝塔面板操作:
1. 点击 **网站** → **Python项目** → **添加项目**
2. 填写信息:
   ```
   项目名称: youtube-backend
   项目路径: /www/wwwroot/youtube-summarizer/backend
   Python版本: 3.11
   框架: 其他
   启动方式: python
   启动文件: main.py
   端口: 8000
   ```

### 2. 安装依赖

在宝塔面板的 **终端** 中执行:
```bash
cd /www/wwwroot/youtube-summarizer/backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
```

### 3. 配置环境变量

创建 `.env` 文件:
```bash
cd /www/wwwroot/youtube-summarizer/backend
nano .env
```

填入以下内容:
```env
YOUTUBE_API_KEY=你的YouTube_API_Key
GEMINI_API_KEY=你的Gemini_API_Key
GEMINI_API_BASE_URL=https://api.apimart.ai/v1
DATABASE_URL=sqlite+aiosqlite:///./youtube_summary.db
```

保存: `Ctrl+O` → `Enter` → `Ctrl+X`

### 4. 启动后端

在宝塔面板:
1. **Python项目** → 找到 `youtube-backend`
2. 点击 **启动**
3. 查看日志确认启动成功

或使用 PM2:
```bash
cd /www/wwwroot/youtube-summarizer/backend
pm2 start main.py --name youtube-backend --interpreter python3
pm2 save
pm2 startup
```

---

## 🌐 第五步: 配置前端

### 1. 构建前端

在你的本地电脑:
```bash
cd frontend

# 修改 API 地址
# 编辑 vite.config.js,将 proxy 改为服务器地址
# 或者直接构建(使用相对路径)

npm run build
```

### 2. 创建网站

宝塔面板操作:
1. 点击 **网站** → **添加站点**
2. 填写信息:
   ```
   域名: 你的服务器IP 或 你的域名
   根目录: /www/wwwroot/youtube-summarizer/frontend/dist
   PHP版本: 纯静态
   ```

### 3. 配置 Nginx 反向代理

点击网站的 **设置** → **配置文件**,在 `server` 块中添加:

```nginx
location /api {
    proxy_pass http://127.0.0.1:8000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location / {
    try_files $uri $uri/ /index.html;
}
```

保存并重启 Nginx。

---

## 🔒 第六步: 配置 HTTPS (可选但推荐)

### 如果你有域名:

1. **域名解析**
   - 在域名服务商添加 A 记录
   - 指向你的服务器IP

2. **申请 SSL 证书**
   - 宝塔面板 → 网站 → 设置 → SSL
   - 选择 **Let's Encrypt**
   - 点击申请(免费)
   - 开启 **强制HTTPS**

### 如果没有域名:
- 可以先用 HTTP 访问
- 或购买域名后再配置

---

## ✅ 第七步: 测试访问

### 1. 测试后端
```bash
curl http://你的服务器IP:8000/
# 应该返回: {"message":"YouTube Video Summarizer API","version":"1.0.0"}
```

### 2. 测试前端
浏览器访问:
```
http://你的服务器IP
或
https://你的域名.com
```

### 3. 测试完整功能
- 浏览热门视频
- 点击"AI 总结"
- 查看历史记录

---

## 🔧 常见问题解决

### 1. 无法访问宝塔面板
```bash
# 检查防火墙
sudo ufw allow 8888
sudo ufw reload

# 或在阿里云安全组开放 8888 端口
```

### 2. 后端启动失败
```bash
# 查看日志
cd /www/wwwroot/youtube-summarizer/backend
pm2 logs youtube-backend

# 检查端口占用
netstat -tunlp | grep 8000
```

### 3. 前端无法访问后端
- 检查 Nginx 配置
- 检查后端是否运行: `pm2 status`
- 检查防火墙: `sudo ufw status`

### 4. 内存不足
```bash
# 查看内存使用
free -h

# 如果宝塔占用太多,可以关闭不需要的服务
# 或创建 swap 交换空间
```

---

## 📊 监控和维护

### 宝塔面板监控
- 首页查看 CPU、内存、磁盘使用率
- 设置监控报警

### 日志查看
```bash
# 后端日志
pm2 logs youtube-backend

# Nginx 日志
tail -f /www/wwwroot/youtube-summarizer/logs/access.log
tail -f /www/wwwroot/youtube-summarizer/logs/error.log
```

### 定期备份
- 宝塔面板 → 计划任务
- 设置每天备份数据库和网站文件

---

## 🚀 性能优化建议

### 1. 开启 Gzip 压缩
宝塔面板 → 网站 → 设置 → 性能优化 → 开启 Gzip

### 2. 配置缓存
```nginx
# 在 Nginx 配置中添加
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 7d;
}
```

### 3. 使用 CDN (可选)
- 将静态资源上传到 CDN
- 加速全国访问

---

## 📝 快速命令参考

```bash
# 重启服务
pm2 restart youtube-backend

# 查看状态
pm2 status

# 查看日志
pm2 logs

# 重启 Nginx
nginx -s reload

# 查看端口
netstat -tunlp | grep 8000

# 查看进程
ps aux | grep python
```

---

## 🎉 部署完成!

访问你的应用:
- **前端**: http://你的IP 或 https://你的域名.com
- **后端API**: http://你的IP:8000
- **宝塔面板**: http://你的IP:8888

有问题随时问我! 😊
