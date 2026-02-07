# Personal Prompt Manager (PPM)

一个**轻量级、本地化、可私有部署**的 Prompt 管理 Web 应用。

## ✨ 核心特性

- **快**：极速检索，一键填充变量并复制
- **稳**：版本自动留痕，随时回滚
- **智**：集成 AI 辅助润色 Prompt

## 🛠 技术栈

- **前端/全栈框架**：Next.js 15 (App Router)
- **UI 组件库**：Shadcn UI + Tailwind CSS v4
- **数据库**：SQLite + Prisma ORM
- **部署**：Docker

## 📁 项目结构

```
ppm/
├── src/
│   ├── app/
│   │   ├── api/           # API 路由
│   │   │   ├── prompts/   # Prompt CRUD + 版本控制
│   │   │   ├── tags/      # 标签管理
│   │   │   ├── settings/  # 系统设置
│   │   │   └── ai/        # AI 优化接口
│   │   ├── page.tsx       # 主页面
│   │   └── layout.tsx     # 根布局
│   ├── components/
│   │   └── ui/            # Shadcn UI 组件
│   ├── lib/
│   │   ├── prisma.ts      # Prisma Client 实例
│   │   ├── template.ts    # 模板引擎工具
│   │   └── utils.ts       # 工具函数
│   ├── types/
│   │   └── index.ts       # TypeScript 类型定义
│   └── generated/
│       └── prisma/        # Prisma 生成的客户端
├── prisma/
│   ├── schema.prisma      # 数据模型定义
│   └── migrations/        # 数据库迁移
├── docs/
│   └── PRD.md             # 产品需求文档
├── Dockerfile             # Docker 镜像构建
├── docker-compose.yml     # Docker Compose 配置
└── package.json
```

## 🚀 快速开始

### 本地开发

```bash
# 安装依赖
npm install

# 初始化数据库
npx prisma migrate dev

# 生成 Prisma Client
npx prisma generate

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

### Docker 部署

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f
```

## 📊 数据模型

### Prompt
- `id`: UUID
- `title`: 标题
- `content`: 当前最新内容
- `isFavorite`: 是否收藏
- `tags`: 关联标签
- `versions`: 版本历史

### Tag
- `id`: UUID
- `name`: 标签名称
- `color`: 标签颜色

### PromptVersion
- `id`: UUID
- `promptId`: 关联 Prompt
- `content`: 历史快照

### Settings
- `apiBaseUrl`: AI API 地址
- `apiKey`: API 密钥
- `modelName`: 模型名称

## 🔧 API 接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/prompts` | 获取 Prompt 列表（支持搜索和标签筛选） |
| POST | `/api/prompts` | 创建新 Prompt |
| GET | `/api/prompts/[id]` | 获取 Prompt 详情 |
| PUT | `/api/prompts/[id]` | 更新 Prompt |
| DELETE | `/api/prompts/[id]` | 删除 Prompt |
| GET | `/api/prompts/[id]/versions` | 获取版本历史 |
| POST | `/api/prompts/[id]/versions` | 恢复到指定版本 |
| GET | `/api/tags` | 获取标签列表 |
| POST | `/api/tags` | 创建标签 |
| DELETE | `/api/tags` | 删除标签 |
| GET | `/api/settings` | 获取系统设置 |
| PUT | `/api/settings` | 更新系统设置 |
| POST | `/api/ai/optimize` | AI 优化 Prompt |

## 📝 模板变量

Prompt 内容支持 `{{variable}}` 格式的变量占位符：

```
请帮我写一个关于 {{topic}} 的 {{type}}，要求 {{requirements}}。
```

系统会自动识别变量并生成输入框，填充后可一键复制渲染后的文本。

## 📄 License

MIT
