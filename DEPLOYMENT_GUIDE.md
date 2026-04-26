# RAG 应用部署指南

## 第一步：在 Render 上部署后端服务

### 1. 注册/登录 Render
- 访问 https://render.com
- 点击 "Get Started for Free"
- 使用 GitHub 账号登录（推荐，可以直接关联你的代码仓库）

### 2. 创建后端 Web 服务
1. 登录后，点击顶部导航栏的 "New +" 按钮
2. 选择 "Web Service"
3. 连接你的 GitHub 账号（如果还没连接）
4. 选择你的仓库：`rag-vector-database`
5. 如果看不到仓库，点击 "Configure account" 授权访问

### 3. 配置服务设置
按以下参数填写：

| 设置项 | 值 |
|--------|-----|
| **Name** | `rag-backend`（或你喜欢的名字） |
| **Region** | 选择离你最近的区域 |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Python 3` |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Instance Type** | 选择 **Free**（免费） |

### 4. 添加环境变量
点击 "Advanced" 添加环境变量：

| 变量名 | 值 |
|--------|-----|
| `OPENAI_API_KEY` | 你的 OpenAI API Key |
| `PYTHON_VERSION` | `3.10.0` |

### 5. 部署
- 点击 "Create Web Service" 按钮
- 等待部署完成（通常需要 2-5 分钟）
- 部署成功后，你会看到一个 URL，类似：`https://rag-backend-xxxx.onrender.com`
- **复制这个 URL**，后面会用到

### 6. 验证后端
- 访问：`https://你的后端URL.onrender.com/api/health`
- 如果看到 `{"status":"healthy","version":"1.0.0"}`，说明后端部署成功！

---

## 第二步：更新前端配置

### 修改 vercel.json
将 `vercel.json` 中的 `YOUR_BACKEND_URL` 替换为你的 Render 后端 URL：

```json
{
  "buildCommand": "cd frontend && npm install && npm run build",
  "outputDirectory": "frontend/dist",
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://你的后端URL.onrender.com/api/:path*"
    }
  ]
}
```

### 修改 netlify.toml
同样更新 `netlify.toml`：

```toml
[build]
  base = "frontend"
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/api/*"
  to = "https://你的后端URL.onrender.com/api/:splat"
  status = 200
```

---

## 第三步：在 Vercel 上部署前端

### 1. 注册/登录 Vercel
- 访问 https://vercel.com
- 点击 "Sign Up" 使用 GitHub 账号登录

### 2. 导入项目
1. 登录后，点击 "Add New..." > "Project"
2. 找到并选择你的 `rag-vector-database` 仓库
3. 点击 "Import"

### 3. 配置项目
Vercel 会自动识别这是一个 Vite + React 项目，配置如下：

| 设置项 | 值 |
|--------|-----|
| **Framework Preset** | Vite |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

### 4. 部署
- 点击 "Deploy" 按钮
- 等待部署完成（通常需要 1-2 分钟）
- 部署成功后，你会得到一个 URL，类似：`https://rag-frontend-xxxx.vercel.app`

---

## 第四步：测试在线网站

1. 访问你的前端 URL：`https://你的前端URL.vercel.app`
2. 测试以下功能：
   - 创建集合（Collection）
   - 上传文档
   - 查询文档
   - 删除集合

---

## 常见问题

### Q: Render 免费实例会休眠吗？
A: 是的，免费实例在 15 分钟无请求后会进入休眠状态。下次请求可能需要 30-50 秒唤醒。

### Q: 如何保持 Render 实例一直运行？
A: 可以使用免费的服务如 [cron-job.org](https://cron-job.org) 每 5 分钟访问一次你的后端健康检查接口来保持活跃。

### Q: 部署后无法上传文件？
A: 确保你的后端已正确配置 CORS（已在代码中配置为允许所有来源）。

### Q: 如何更新代码？
A: 直接推送代码到 GitHub 的 `main` 分支，Render 和 Vercel 会自动检测并重新部署。
