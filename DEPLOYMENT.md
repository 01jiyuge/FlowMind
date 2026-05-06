# FlowMind 部署指南

## 🚀 Vercel 一键部署

### 前端部署

1. **访问 Vercel**: https://vercel.com/
2. **登录账号**: 使用 GitHub 账号登录
3. **新建项目**: 
   - 点击 "Add New" → "Project"
   - 选择你的 GitHub 仓库 `01jiyuge/FlowMind`
   - 在 "Root Directory" 中输入 `frontend`
4. **配置构建**:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **部署**: 点击 "Deploy"

### 后端部署

1. **新建项目**:
   - 再次点击 "Add New" → "Project"
   - 同样选择 `01jiyuge/FlowMind`
   - 在 "Root Directory" 中输入 `backend`
2. **配置构建**:
   - Framework Preset: Other
   - Build Command: `go build -o main cmd/main.go`
   - Output Directory: (留空)
3. **添加环境变量**:
   ```
   PORT=3000
   ```
4. **部署**: 点击 "Deploy"

### 更新前端配置

部署成功后，更新 `frontend/vercel.json` 中的后端地址：

```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://your-backend-domain/api/$1"
    }
  ]
}
```

---

## 📋 部署状态

| 服务 | 状态 | 地址 |
|------|------|------|
| 前端 | ⏳ 待部署 | https://flowmind-01jiyuge.vercel.app |
| 后端 | ⏳ 待部署 | https://flowmind-backend-01jiyuge.vercel.app |

---

## ✅ 部署清单

- [ ] 在 Vercel 创建前端项目
- [ ] 在 Vercel 创建后端项目
- [ ] 更新前端的 API 代理配置
- [ ] 启用 GitHub Pages（可选）
- [ ] 配置数据库（生产环境）

---

## 🔧 环境变量（生产环境）

后端需要配置以下环境变量：

```bash
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your-password
DB_NAME=flowmind
JWT_SECRET=your-secret-key
```

---

## 📡 访问地址

部署完成后：
- 前端: `https://flowmind-01jiyuge.vercel.app`
- 后端 API: `https://flowmind-backend-01jiyuge.vercel.app/api`