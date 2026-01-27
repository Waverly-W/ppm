# 产品需求文档 (PRD): Personal Prompt Manager

| 版本 | 日期 | 状态 | 修改人 | 备注 |
| --- | --- | --- | --- | --- |
| v1.0 | 2025-XX-XX | 规划中 | PM | MVP 定义 |

## 1. 产品概述 (Overview)

### 1.1 背景

用户在日常开发和对话中频繁使用 Prompt，但面临历史记录丢失、迭代版本混乱、重复填充变量繁琐等痛点。

### 1.2 核心目标

打造一个**轻量级、本地化、可私有部署**的 Web 应用。
**核心价值主张**：

* **快**：极速检索，一键填充变量并复制。
* **稳**：版本自动留痕，随时回滚。
* **智**：集成 AI 辅助润色 Prompt。

## 2. 用户角色与流程 (User Roles & Flow)

* **唯一用户**：个人开发者/极客。
* **核心使用流**：
1. **查找**：通过标签/关键词搜索 Prompt。
2. **实例化**：选中 Prompt -> 识别 `{{变量}}` -> 填写变量值 -> 生成最终文本。
3. **复制**：一键复制到剪贴板 -> 去目标处粘贴。


* **维护流**：
1. **迭代**：修改 Prompt -> 保存 -> 系统自动生成新 Version -> 发现效果变差 -> 回滚旧 Version。



## 3. 功能需求 (Functional Requirements)

### 3.1 核心管理模块 (Core Management)

* **Prompt 列表**：
* 卡片式或列表式展示。
* 展示字段：标题、标签 (Tags)、最后更新时间、预览文本。


* **标签系统 (Tag System)**：
* 支持创建、删除、选择标签。
* 支持多标签筛选（例如：同时选中 "Coding" 和 "Python"）。


* **全文检索**：
* 基于 Title 和 Content 进行模糊匹配。



### 3.2 编辑与模版引擎 (Editor & Template Engine)

* **变量识别**：
* 自动正则匹配 Prompt 文本中的 `{{variable}}` 格式。
* 在 UI 上动态渲染对应的输入框 (Input/Textarea)。


* **快速复制 (Quick Copy)**：
* **原始复制**：复制带变量符号的源文本。
* **渲染复制**：复制填充变量后的最终文本。


* **AI 辅助 (AI Copilot)**：
* 在编辑页提供 "AI 优化" 按钮。
* 功能：调用配置好的 LLM，对当前 Prompt 进行润色或扩写。



### 3.3 版本控制 (Version Control)

* **自动版本化**：每次点击“保存”，若内容有变动，自动在 `Versions` 表新增记录。
* **版本切换**：
* 提供下拉菜单或时间轴展示历史版本。
* 点击历史版本可预览内容。
* **“激活/恢复” (Restore)**：将选中的历史版本覆盖为当前主版本。



### 3.4 系统设置 (Settings)

* **AI 服务配置**：
* API Base URL (默认 OpenAI 格式)。
* API Key (本地存储，前端加密或仅后端透传)。
* Model Name (e.g., gpt-4o, deepseek-chat)。



## 4. 技术架构 (Technical Architecture)

### 4.1 技术栈 (Tech Stack)

* **前端/全栈框架**：**Next.js (App Router)**
* 理由：React 生态，SSR/SSG 保证首屏速度，API Routes 直接处理后端逻辑，无需额外部署后端服务。


* **UI 组件库**：**Shadcn UI + Tailwind CSS**
* 理由：美观、轻量、高度可定制，符合现代化审美。


* **数据库**：**SQLite**
* **ORM**：**Prisma** 或 **Drizzle ORM**。
* 理由：单文件数据库，零配置，易备份，完美契合个人低频高读写场景。


* **部署**：**Docker**
* 交付物：包含 `Dockerfile` 和 `docker-compose.yml`。



### 4.2 数据模型 (Data Schema 简述)

* **Prompt**
* `id`: UUID
* `title`: String
* `content`: Text (当前最新内容)
* `tags`: String[] (或关联表)
* `is_favorite`: Boolean
* `created_at`, `updated_at`


* **PromptVersion**
* `id`: UUID
* `prompt_id`: FK
* `content`: Text (历史快照)
* `created_at`: DateTime



## 5. 交互与界面设计建议 (UI/UX)

1. **主界面 (Dashboard)**：
* 左侧：标签过滤器 (Tag Cloud)。
* 顶部：超大搜索框 (Cmd+K 风格)。
* 中间：Prompt 列表。


2. **详情弹窗/抽屉 (Detail View)**：
* 尽量避免页面跳转，使用 **Sheet (右侧抽屉)** 或 **Dialog** 打开 Prompt 详情，保持上下文。
* 左半部分：源码编辑区 + 版本选择。
* 右半部分（或下方）：变量填充区 + 预览结果 + 大大的“复制”按钮。



## 6. 开发路线图 (Roadmap)

* **Phase 1 (MVP)**: 基础 CRUD，Tag 系统，SQLite 接入，Docker 镜像。
* **Phase 2 (Template)**: `{{}}` 正则解析与动态输入框渲染，一键复制功能。
* **Phase 3 (Enhance)**: 版本回溯功能，AI 优化接口对接。
