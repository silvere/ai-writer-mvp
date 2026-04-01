# AI 内容创作者选题到初稿助手

一个最小可用的 Next.js 写作工具：输入主题、平台、读者和补充信息，输出标题候选、文章提纲、文章初稿和一句话摘要。

## 当前能力

- 输入：主题 / 平台 / 目标读者 / 风格 / 补充信息
- 输出：标题 / 提纲 / 初稿 / 摘要
- 支持两种模式：
  - 有 `OPENAI_API_KEY`：走真模型
  - 没有 API Key：自动回退到 mock 输出
- 前端支持按块复制：标题、提纲、初稿、摘要、全文

## 本地运行

```bash
npm install
cp .env.example .env.local
npm run dev
```

打开 <http://localhost:3000>

## 环境变量

```bash
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-4.1-mini
OPENAI_BASE_URL=https://api.openai.com/v1
```

不填 `OPENAI_API_KEY` 也能跑，只是会输出 mock 内容。

## 最推荐的部署方案：Vercel

原因很简单：

- Next.js 原生适配
- 不需要自己管 Node 进程
- 首发最快
- 适合这种 MVP

### 部署步骤

1. 把 `task-kanban` 目录推到一个 GitHub 仓库
2. 登录 Vercel，导入该仓库
3. Root Directory 选 `task-kanban`
4. 在 Vercel 项目里配置环境变量：
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL`（可选）
   - `OPENAI_BASE_URL`（可选）
5. 点击 Deploy

### 适合现在的原因

这项目是一个典型的 Next.js 小工具，没数据库、没复杂基础设施、没异步队列，扔上 Vercel 就能跑。

## 备用方案：Docker 自托管

如果你之后想挂在自己的服务器、NAS 或 VPS 上，就走 Docker。

### 构建镜像

```bash
docker build -t ai-writer-mvp .
```

### 运行容器

```bash
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your_key \
  -e OPENAI_MODEL=gpt-4.1-mini \
  ai-writer-mvp
```

## 我对部署的建议

### 第一阶段：先上 Vercel

目标是：

- 尽快拿到公网链接
- 自己先真实使用
- 给别人演示
- 验证有没有人愿意持续打开

### 第二阶段：再决定是否自托管

只有当下面这些问题真的出现，再考虑自己托管：

- 请求量上来了
- 你要接更多模型供应商
- 你要接数据库 / 登录 / 账单
- 你想把它并入自己的统一服务

## 下一步最值得做的功能

1. 一次生成公众号版 + 小红书版
2. 支持 URL 参考资料抓取
3. 保存历史记录
4. 加一个演示页 / landing page
5. 加基础埋点，观察用户更常复制哪一块
