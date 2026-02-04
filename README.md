# 💪 个人运动追踪应用

基于 Vue 3 + TypeScript + Cloudflare Workers 的个人运动记录应用。

## 功能特性

- 📝 记录多种运动类型（跑步、骑行、游泳、力量训练等）
- 📊 运动数据统计分析（周/月统计、热量消耗、运动分布）
- 🔐 简单密码认证保护
- 📱 响应式设计，支持移动端
- ⚡ 快速部署到 Cloudflare Workers

## 技术栈

- **前端**: Vue 3 + Composition API + TypeScript
- **状态管理**: Pinia
- **UI框架**: TailwindCSS
- **后端**: Cloudflare Workers
- **数据库**: D1
- **会话存储**: KV Namespace

## 项目结构

```
my-fitness-app/
├── src/
│   ├── components/       # Vue组件
│   │   ├── WorkoutForm.vue
│   │   ├── WorkoutList.vue
│   │   └── WorkoutCard.vue
│   ├── views/
│   │   ├── Dashboard.vue
│   │   └── LoginView.vue
│   ├── stores/           # Pinia状态管理
│   │   ├── auth.ts
│   │   └── workouts.ts
│   ├── services/         # API服务
│   │   ├── api.ts
│   │   └── types.ts
│   ├── utils/            # 工具函数
│   │   └── date.ts
│   ├── router/           # 路由配置
│   └── assets/           # 静态资源
├── server/
│   ├── handlers/         # Workers处理器
│   │   ├── auth.ts
│   │   ├── workouts.ts
│   │   └── stats.ts
│   └── db/               # 数据库
│       └── migrations/
└── wrangler.jsonc        # Workers配置
```

## 快速开始

### 1. 安装依赖

```sh
npm install
```

### 2. 配置环境变量

复制环境变量模板并配置：

```sh
cp .env.example .env
```

编辑 `.env` 文件，设置管理员密码。

### 3. 本地开发

同时启动前端和Workers后端：

```sh
npm run dev
```

或分别启动：

```sh
npm run dev:vite    # 前端开发服务器 (http://localhost:5173)
npm run dev:workers # Workers后端 (http://localhost:8787)
```

### 4. 类型检查

```sh
npm run type-check
```

### 5. 构建部署

```sh
# 构建前端
npm run build

# 部署到Cloudflare
npm run deploy
```

## Cloudflare D1 数据库设置

### 创建数据库

```sh
wrangler d1 create fitness-db
```

### 应用迁移

```sh
npm run db:migrate
```

### 打开数据库Studio

```sh
npm run db:studio
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 登录 |
| POST | /api/auth/logout | 登出 |
| GET | /api/auth/check | 检查认证状态 |
| GET | /api/workouts | 获取运动记录列表 |
| POST | /api/workouts | 创建运动记录 |
| GET | /api/workouts/:id | 获取单个运动记录 |
| PUT | /api/workouts/:id | 更新运动记录 |
| DELETE | /api/workouts/:id | 删除运动记录 |
| POST | /api/stats | 获取统计数据 |

## 默认密码

开发环境默认密码: `fitness2024`

**生产环境请务必修改密码！**
