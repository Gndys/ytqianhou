# 🚀 GitHub 自动部署指南

## 为什么使用 GitHub 自动部署？

✅ **自动化**: 推送代码后自动部署，无需手动上传  
✅ **版本控制**: 所有更改都有记录  
✅ **回滚方便**: 出问题可以快速回退  
✅ **团队协作**: 多人开发更方便  

---

## 📋 部署步骤

### 第一步: 初始化 Git 仓库 (5分钟)

```bash
# 1. 初始化 Git
cd /Users/gndys/Documents/编程开发/开发中ind/gemini3\ 测试/油管+gemini
git init

# 2. 添加所有文件
git add .

# 3. 提交
git commit -m "初始提交"
```

---

### 第二步: 创建 GitHub 仓库 (5分钟)

1. 访问 https://github.com/new
2. 创建新仓库（可以设为私有）
3. **不要**勾选 "Initialize with README"

```bash
# 4. 关联远程仓库
git remote add origin https://github.com/你的用户名/你的仓库名.git

# 5. 推送代码
git branch -M main
git push -u origin main
```

---

### 第三步: 配置 GitHub Secrets (10分钟)

在 GitHub 仓库页面:

1. 点击 **Settings** → **Secrets and variables** → **Actions**
2. 点击 **New repository secret**
3. 添加以下 4 个密钥:

| 名称 | 值 | 说明 |
|------|-----|------|
| `SERVER_HOST` | 你的服务器IP | 例如: 123.45.67.89 |
| `SERVER_USERNAME` | root | 服务器用户名 |
| `SERVER_PASSWORD` | 你的密码 | 服务器密码 |
| `SERVER_PORT` | 22 | SSH 端口 |

---

### 第四步: 首次手动部署 (15分钟)

**注意**: 第一次仍需手动部署，之后就全自动了！

#### 1. 上传代码到服务器
```bash
# SSH 登录服务器
ssh root@你的服务器IP

# 克隆仓库
cd /www/wwwroot
git clone https://github.com/你的用户名/你的仓库名.git youtube-summarizer
cd youtube-summarizer
```

#### 2. 配置后端
```bash
cd backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 创建 .env 文件
nano .env
```

**`.env` 文件内容**:
```env
YOUTUBE_API_KEY=你的YouTube_API_Key
GEMINI_API_KEY=你的Gemini_API_Key
GEMINI_API_BASE_URL=https://api.apimart.ai/v1
DATABASE_URL=sqlite+aiosqlite:///./youtube_summary.db
```

```bash
# 启动后端服务
pm2 start main.py --name youtube-backend --interpreter python3
pm2 save
pm2 startup
```

#### 3. 配置前端
```bash
# 在宝塔面板创建网站
# 域名: 你的IP或域名
# 根目录: /www/wwwroot/youtube-summarizer/frontend/dist
```

#### 4. 配置 Nginx
```bash
# 编辑 Nginx 配置
nano /www/server/panel/vhost/nginx/你的站点.conf
```

参考 `nginx.conf.template` 文件配置反向代理。

---

### 第五步: 测试自动部署 (5分钟)

#### 本地修改代码
```bash
# 修改任意文件
echo "# 测试自动部署" >> README.md

# 提交并推送
git add .
git commit -m "测试自动部署"
git push
```

#### 查看部署进度
1. 访问 GitHub 仓库
2. 点击 **Actions** 标签
3. 查看部署进度和日志

✅ **成功**: 绿色对勾  
❌ **失败**: 红色叉号（点击查看错误日志）

---

## 🔄 日常使用流程

### 本地开发
```bash
# 1. 修改代码
# 2. 测试功能

# 3. 提交更改
git add .
git commit -m "描述你的更改"

# 4. 推送到 GitHub（自动触发部署）
git push
```

### 手动触发部署
1. 访问 GitHub 仓库
2. 点击 **Actions** → **自动部署到服务器**
3. 点击 **Run workflow** → **Run workflow**

---

## 🛠️ 常见问题

### 1. 部署失败怎么办？

**查看日志**:
- GitHub Actions 页面查看错误信息
- 服务器查看 PM2 日志: `pm2 logs youtube-backend`

**常见错误**:
- ❌ SSH 连接失败 → 检查 Secrets 配置
- ❌ 权限问题 → 检查服务器目录权限
- ❌ 端口占用 → 重启 PM2 服务

### 2. 如何回滚到之前的版本？

```bash
# SSH 登录服务器
ssh root@你的服务器IP

cd /www/wwwroot/youtube-summarizer

# 查看提交历史
git log --oneline

# 回滚到指定版本
git reset --hard 提交ID

# 重启服务
pm2 restart youtube-backend
```

### 3. 如何只部署前端或后端？

修改 `.github/workflows/deploy.yml`:

**只部署前端**:
```yaml
source: "frontend/dist/"
```

**只部署后端**:
```yaml
source: "backend/"
```

### 4. 环境变量会被覆盖吗？

**不会**！`.env` 文件在 `.gitignore` 中，不会被上传。

如果需要更新环境变量:
```bash
# SSH 登录服务器
ssh root@你的服务器IP
cd /www/wwwroot/youtube-summarizer/backend
nano .env
# 修改后重启
pm2 restart youtube-backend
```

---

## 🎯 进阶配置

### 1. 多环境部署

创建 `develop` 分支用于测试:
```yaml
on:
  push:
    branches:
      - main      # 生产环境
      - develop   # 测试环境
```

### 2. 部署通知

添加钉钉/企业微信通知:
```yaml
- name: 发送通知
  if: always()
  run: |
    curl 'https://你的webhook地址' \
      -H 'Content-Type: application/json' \
      -d '{"text": "部署完成"}'
```

### 3. 自动测试

在部署前运行测试:
```yaml
- name: 运行测试
  run: |
    cd backend
    python -m pytest tests/
```

---

## 📊 对比: 手动 vs 自动部署

| 特性 | 手动部署 | GitHub 自动部署 |
|------|----------|----------------|
| 部署时间 | 10-15分钟 | 3-5分钟 |
| 操作步骤 | 打包→上传→解压→重启 | git push |
| 出错风险 | 高 | 低 |
| 版本管理 | 困难 | 自动 |
| 团队协作 | 困难 | 简单 |
| 回滚 | 困难 | 一条命令 |

---

## ✅ 部署检查清单

### 首次配置
- [ ] 创建 GitHub 仓库
- [ ] 配置 4 个 Secrets
- [ ] 服务器首次手动部署
- [ ] 测试自动部署

### 每次推送前
- [ ] 本地测试通过
- [ ] 提交信息清晰
- [ ] 检查 .gitignore

### 部署后
- [ ] 查看 Actions 状态
- [ ] 访问网站测试
- [ ] 检查 PM2 状态

---

## 🎉 完成！

现在你只需要:
1. 本地修改代码
2. `git push`
3. 等待 3-5 分钟
4. 自动部署完成！

**再也不用手动上传了！** 🚀

---

## 📚 相关文档

- [GitHub Actions 文档](https://docs.github.com/cn/actions)
- [PM2 文档](https://pm2.keymetrics.io/)
- [Nginx 配置](nginx.conf.template)

---

**有问题随时问我！** 💬
