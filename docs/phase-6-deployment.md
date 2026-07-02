# Phase 6: 部署上线文档

> **日期**: 2026-07-02 | **状态**: ✅ 就绪

---

## 一、部署方案

### 推荐方案: 单VPS + PM2 (最简单)

```bash
# 1. 服务器准备
# - Node.js 20 LTS
# - Git
# - PM2: npm install -g pm2

# 2. 克隆项目
git clone <repo-url> /opt/language-learning-app
cd /opt/language-learning-app

# 3. 安装依赖
npm run install:all

# 4. 配置环境变量
cp server/.env.example server/.env
# 编辑 server/.env:
#   NODE_ENV=production
#   JWT_SECRET=<生成随机密钥>
#   AI_PROVIDER=openai (或 mock)
#   OPENAI_API_KEY=<你的API密钥>
#   CORS_ORIGIN=https://你的域名

# 5. 运行数据库迁移
npm run migrate

# 6. 构建前端
cd client && npm run build

# 7. 构建后端
cd ../server && npm run build

# 8. 启动 (Express同时服务前端静态文件+API)
# 需在app.ts中添加静态文件服务:
# app.use(express.static(path.resolve(__dirname, '../../client/dist')));
# app.get('*', (req, res) => { res.sendFile(...); });

pm2 start dist/app.js --name language-learning
pm2 save
pm2 startup
```

### 备选方案: 前后端分离部署

| 部分 | 平台 | 说明 |
|------|------|------|
| 前端SPA | Vercel / Netlify | 免费、SSL、CDN、自动构建 |
| 后端API | Railway / Render | 免费额度、自动部署 |
| 数据库 | SQLite (文件) | 需持久化存储(Railway Volume) |

---

## 二、生产环境配置清单

### 2.1 环境变量 (server/.env)

```env
NODE_ENV=production
PORT=3000

# 生成随机密钥: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=<32字节随机hex>
JWT_EXPIRES_IN=24h

# AI Provider切换
AI_PROVIDER=openai     # mock | openai | azure
OPENAI_API_KEY=sk-xxx
OPENAI_MODEL=gpt-4o

# 生产域名
CORS_ORIGIN=https://yourdomain.com
```

### 2.2 安全加固

- [x] JWT Token + 过期机制
- [x] bcrypt密码哈希 (10轮salt)
- [x] CORS限制生产域名
- [x] API Key仅存后端，前端不可见
- [ ] 建议添加: helmet中间件 (HTTP安全头)
- [ ] 建议添加: express-rate-limit (已安装，需配置)
- [ ] 建议添加: HTTPS (Nginx反向代理 + Let's Encrypt)

### 2.3 Nginx反向代理配置 (推荐)

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # 前端静态文件
    location / {
        root /opt/language-learning-app/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # API代理
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # SSE支持 (关键!)
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 300s;
    }
}
```

---

## 三、项目启动命令

```bash
# 开发环境
npm run dev            # 同时启动前后端 (端口3000 + 5173)

# 单独启动
npm run dev:client     # 前端: localhost:5173
npm run dev:server     # 后端: localhost:3000

# 数据库
npm run migrate        # 运行所有迁移

# 生产构建
npm run build          # 构建前后端
```

---

## 四、故障排查

| 问题 | 检查 |
|------|------|
| 端口被占用 | 更换PORT环境变量或kill进程 |
| 数据库锁定 | SQLite单写限制，生产环境建议迁移MySQL |
| AI API超时 | 检查API Key和网络，AI_PROVIDER可切回mock |
| SSE断连 | 检查Nginx proxy_buffering是否设为off |
| 前端路由404 | Nginx配置 try_files $uri /index.html |
