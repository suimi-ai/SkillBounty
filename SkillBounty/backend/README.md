# MVP Backend

MVP 阶段后端 API 服务

## 技术栈

- Node.js 18+
- Express.js
- Prisma ORM
- PostgreSQL
- JWT 认证

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置数据库

编辑 `.env` 文件，配置 PostgreSQL 连接：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mvp_db?schema=public"
JWT_SECRET="your-secret-key"
PORT=3000
```

### 3. 初始化数据库

```bash
# 创建数据库（需要先创建空的 mvp_db 数据库）
npx prisma db push

# 或使用迁移
npx prisma migrate dev
```

### 4. 启动开发服务器

```bash
npm run dev
```

服务器将在 http://localhost:3000 启动

## API 端点

### 认证

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/wallet/login | 钱包登录 |
| POST | /api/auth/wallet/bind | 绑定邮箱 |

### 用户

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/users/me | 获取当前用户信息 |
| PUT | /api/users/me | 更新用户资料 |
| GET | /api/users/:id | 获取他人公开资料 |

### 任务

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/tasks | 任务列表 |
| POST | /api/tasks | 创建任务 |
| GET | /api/tasks/:id | 任务详情 |
| PUT | /api/tasks/:id | 更新任务 |
| DELETE | /api/tasks/:id | 删除任务 |
| POST | /api/tasks/:id/fund | 托管赏金 |
| POST | /api/tasks/:id/claim | 认领任务 |
| POST | /api/tasks/:id/submit | 提交成果 |
| POST | /api/tasks/:id/approve | 验收通过 |
| POST | /api/tasks/:id/reject | 验收拒绝 |
| POST | /api/tasks/:id/dispute | 发起争议 |

### 订单

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/orders | 订单列表 |
| GET | /api/orders/:id | 订单详情 |

## 任务状态流转

```
CREATED → FUNDED → ASSIGNED → SUBMITTED → APPROVED
                              ↓           ↓
                           REJECT    (CLOSED)
                              ↓
                           ASSIGNED
                              ↓
                           DISPUTED
```

## 开发规范

- 使用 TypeScript
- 遵循 RESTful API 设计
- 认证：除特别说明外均需携带 JWT Token

## 项目结构

```
src/
├── config/           # 配置文件
├── controllers/     # 控制器
├── services/         # 业务逻辑
├── middleware/       # 中间件
├── routes/          # 路由定义
├── utils/           # 工具函数
├── types/           # 类型定义
└── app.ts           # 入口文件
```
