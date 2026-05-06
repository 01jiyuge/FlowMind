# FlowMind - 企业级 Agentic 编排与交付平台

一个支持可视化编排、具备代码执行与自愈能力、兼容 MCP 协议的企业级 AI 开发操作系统。

## ✨ 功能特性

### 核心功能
- **可视化编排** - 拖拽式节点编辑器，支持 Start/End/Code/MCP/Condition 节点
- **工作流管理** - 创建、保存、加载、删除工作流
- **MCP 协议** - 支持连接外部数据源和工具
- **代码执行** - 安全沙箱环境执行 AI 生成代码
- **执行引擎** - 支持异步工作流执行和状态追踪
- **版本控制** - 工作流版本管理与回滚

### 安全特性
- **JWT 认证** - 基于 Token 的身份验证
- **请求限流** - IP 级别的请求频率限制
- **代码沙箱** - Docker 隔离的代码执行环境
- **输入校验** - 参数验证与安全防护

### 用户体验
- **撤销/重做** - 支持操作历史
- **工作流导入/导出** - JSON 格式数据交换
- **节点连线** - SVG 可视化连接线
- **响应式设计** - 现代化 UI 界面

## 🛠️ 技术栈

| 模块 | 技术 |
|------|------|
| 后端核心 | Go (Golang) + Gin |
| 前端交互 | React + TypeScript + Vite |
| 可视化编排 | ReactFlow 风格节点编辑器 |
| 数据存储 | MySQL |
| 代码执行 | Docker / WebAssembly |
| 认证系统 | JWT |

## 🚀 快速开始

### 环境要求
- Go 1.22+
- Node.js 20+
- MySQL 8.0+

### 开发模式

**启动后端**
```bash
cd backend
go mod download
go run cmd/main.go
```

**启动前端**
```bash
cd frontend
npm install
npm run dev
```

### Docker 部署

```bash
docker-compose up -d
```

### 访问地址
- 前端: http://localhost:5173
- 后端 API: http://localhost:8080

## 🔑 测试账号

```
用户名: admin
密码: admin123
```

## 📁 项目结构

```
FlowMind/
├── backend/                    # Go 后端服务
│   ├── cmd/main.go            # 服务入口
│   ├── internal/
│   │   ├── controller/        # REST API 控制器
│   │   ├── database/          # 数据存储
│   │   ├── engine/            # 工作流执行引擎
│   │   ├── mcp/               # MCP 协议实现
│   │   ├── middleware/        # 中间件（认证、限流）
│   │   └── router/            # API 路由
│   └── go.mod                 # Go 依赖
├── frontend/                   # React 前端
│   ├── src/
│   │   ├── components/        # UI 组件
│   │   ├── App.tsx            # 主应用
│   │   └── index.css          # 样式文件
│   └── package.json
├── deploy/                    # 部署配置
│   └── mysql/init.sql         # MySQL 初始化脚本
├── .github/workflows/         # GitHub Actions
└── docker-compose.yml         # Docker 编排配置
```

## 📡 API 接口

### 认证
- `POST /api/login` - 用户登录

### 工作流
- `GET /api/workflows` - 获取工作流列表
- `POST /api/workflows` - 创建工作流
- `GET /api/workflows/:id` - 获取工作流详情
- `PUT /api/workflows/:id` - 更新工作流
- `DELETE /api/workflows/:id` - 删除工作流
- `POST /api/workflows/:id/execute` - 执行工作流

### 版本控制
- `GET /api/workflows/:id/versions` - 获取版本列表
- `POST /api/workflows/:id/versions` - 创建版本
- `POST /api/workflows/:id/versions/:versionId/rollback` - 回滚版本

### 健康检查
- `GET /health` - 健康检查
- `GET /ready` - 就绪检查

## 🔧 部署到 GitHub Pages

### 自动部署
项目已配置 GitHub Actions，推送代码到 `main` 分支后自动部署到 GitHub Pages。

### 手动部署
```bash
cd frontend
npm install
npm run build
npx gh-pages -d dist
```

### 访问地址
部署成功后访问：`https://<username>.github.io/FlowMind/`

## 📝 License

MIT License

## 🤝 Contributing

欢迎提交 Issue 和 Pull Request！