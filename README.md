# education-web

教育项目前端 monorepo，包含三个独立构建、独立部署的子应用与四个共享包。

详细架构设计见 [`doc/架构设计文档.md`](./doc/架构设计文档.md)；产品需求见 [`doc/教育平台PRD.md`](./doc/教育平台PRD.md)；学生端 H5 开发规格见 [`doc/学生端h5/功能蓝图PRD.md`](./doc/学生端h5/功能蓝图PRD.md)。

## 目录结构

```
education-web/
├─ apps/
│  ├─ admin-pc/          @education/admin-pc    PC 管理端（端口 1768，antd 5）
│  ├─ student-pc/        @education/student-pc   PC 学生端（端口 1769，antd 5）
│  └─ student-h5/        @education/student-h5   H5 学生端（端口 1770，antd-mobile 5）
├─ packages/
│  ├─ config/            ESLint 预设、Vite 配置预设 createAppConfig
│  ├─ common/            带前缀 storage、工具函数、常量（与框架业务无关）
│  ├─ request/           axios 封装（依赖注入、错误归一化、401 并发去重）
│  └─ api/               接口模块与类型（auth / study，后端 springdoc OpenAPI）
├─ pnpm-workspace.yaml   workspace + catalog 版本统一
├─ turbo.json            构建 / 类型检查任务编排与缓存
├─ tsconfig.base.json    共享 TS 配置与 @education/* 路径映射
├─ vitest.config.ts      单元测试配置
└─ eslint.config.js      引入 @education/config/eslint
```

每个 app 内部结构：

```
src/
├─ app/          router.tsx providers.tsx queryClient.ts theme.ts request.ts（PC 另有 message.ts）
├─ components/   AuthGuard / ErrorBoundary / RouteError / PageLoading
├─ layouts/      AdminLayout | StudentLayout | MobileLayout
├─ pages/
│  ├─ login / home / error/Forbidden / error/NotFound
│  ├─ content/units、content/vocabularies   （admin-pc：单元管理、单词管理 + 批量导入）
│  └─ units/、units/detail、units/cards、units/dictation （学生端：单元列表、单词表、记忆卡、听音写词）
├─ utils/        audio.ts（学生端发音播放：audioUrl 优先，speechSynthesis 兜底）
├─ stores/       auth.ts（Zustand + 按端隔离的 storage）
├─ styles/       index.css（Tailwind v4 @theme + 最小 reset）
├─ main.tsx
└─ env.d.ts
```

页面私有组件和 hooks 直接放在 `pages/<页面>/` 下；跨页面复用时再上移到 `src/components`、`src/hooks`、`src/stores`。接口函数统一放 `packages/api`。

## 环境要求

- Node >= 22.22.2（见 `.nvmrc`，当前要求 22.22.2）
- pnpm 10.33.4（`packageManager` 已固定）
- H5 目标机型 iPhone 8 / 12 / 16，基线 iOS 16.4+（iPhone 8 需在 iOS 16.7）

## 常用命令

```bash
pnpm install

# 本地开发
pnpm dev            # 同时启动三端：1768 / 1769 / 1770
pnpm dev:admin      # 仅管理端 http://localhost:1768
pnpm dev:student    # 仅学生 PC 端 http://localhost:1769
pnpm dev:h5         # 仅学生 H5 端 http://localhost:1770

# 构建（单端 / 全部）
pnpm build:admin
pnpm build:student
pnpm build:h5
pnpm build

# 质量检查
pnpm typecheck      # 三端 tsc --noEmit
pnpm lint           # 全仓库 ESLint
pnpm test           # Vitest（配置保留，当前仓库无测试文件）
pnpm check          # typecheck + lint + test
pnpm format         # Prettier 格式化
```

## 环境变量

每个 app 在 `.env.development` / `.env.test` / `.env.production` 中维护自己的变量：

| 变量                   | 说明                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`    | 接口前缀 `/api`                                                                                |
| `VITE_PROXY_TARGET`    | 开发代理目标；`.env.development` 为 `http://localhost:8080`，test/prod 留空                    |
| `VITE_STORAGE_PREFIX`  | 本地存储前缀，用于隔离同域名下各端登录态：`edu_admin_` / `edu_student_pc_` / `edu_student_h5_` |
| `VITE_PUBLIC_PATH`     | 部署 base 路径，默认 `/`，同域子路径部署时修改（如 `/admin/`）                                 |
| `VITE_ROUTER_BASE`     | React Router basename；未配置时由 `VITE_PUBLIC_PATH` 推导                                      |
| `VITE_APP_TITLE`       | 应用标题                                                                                       |
| `VITE_BUILD_SOURCEMAP` | 设为 `true` 时产出 sourcemap                                                                   |

## 请求与鉴权约定

- 后端返回结构默认 `{ code, data, message }`，`code === 0`（或 `'0'`）视为成功，可在 `configureRequest` 的 `isSuccess` 中调整。
- 登录成功后 token 以 `Bearer <token>` 放入 `Authorization` 请求头（header 名与前缀可配）。
- `packages/request` 不依赖任何 UI 框架：各 app 在 `src/app/request.ts` 中注入 `getToken` / `onUnauthorized` / `onError`。
  - PC 端 `onError` 使用 `App.useApp()` 的 `message`（不使用静态方法）。
  - H5 端 `onError` 使用 antd-mobile `Toast`。
- 401 处理：并发去重；清空本端 auth store → `queryClient.clear()` → 若不在 `/login` 则带上 `redirect` 跳转登录页。登录接口传 `skipAuthRedirect: true`，401 只提示错误不跳转。
- 登录回跳参数使用 `isSafeInternalPath` 校验，仅允许站内单 `/` 路径。
- 兼容 204 / 空响应体；取消请求不触发错误提示。
- 后端 `education-server` 已落地，本地 dev 通过 Vite `/api` 代理联调（`http://localhost:8080`）；接口业务范围见 `doc/架构设计文档.md` 与 `education-server/doc/education-server架构设计文档.md`。
- 角色路径隔离：`/api/admin/**` 仅 ADMIN，`/api/student/**` 仅 STUDENT，越权返回 403 JSON。

## 样式约定

- **Tailwind v4**，三端统一：
  - PC 端使用 `@tailwindcss/vite`；H5 端使用 `@tailwindcss/postcss` + `postcss-px-to-viewport-8-plugin`（375 设计稿，`minPixelValue: 2` 保留 1px/2px 细线）。
  - 注意：px-to-viewport 插件默认会跳过父级带 `@layer` 的规则，而 Tailwind v4 的产物都在 `@layer` 内，因此 H5 的 `postcss.config.js` 必须设置 `mediaQuery: true`，让 `@layer` 内的工具类也参与 px→vw 转换（rem 类工具类不受影响）。
  - 不引入 preflight，入口 CSS 手写最小 reset（含 `border: 0 solid`）。
  - 层顺序：PC `@layer theme, base, antd, components, utilities;`，配合 antd `<StyleProvider layer>`；H5 `@layer theme, base, components, utilities;`。
  - `@source '../../../../packages/common/src'` 等声明共享包扫描范围。
- **antd 5（PC）**：主题 token 在 `src/app/theme.ts`，与 CSS `@theme` 主色保持一致。
- **antd-mobile 5（H5）**：使用预编译普通 CSS（无 StyleProvider），主题通过 unlayered 的 `--adm-*` CSS 变量覆盖；确实需要用工具类覆盖组件属性时使用 v4 important 语法（如 `bg-primary!`）。
- **H5 适配**：
  - 动态根字号 `font-size: calc(100vw / 375 * 16)`，Tailwind rem 工具类等比缩放；`@media (min-width: 480px)` 使用 `128%` 封顶（不写 px，避免被转 vw）。
  - antd-mobile 与自定义 px 由 px-to-vw 转换。
  - viewport `viewport-fit=cover`，顶部使用 `SafeArea` / `env(safe-area-inset-top)`，底部使用 antd-mobile `<SafeArea position="bottom" />`；高度使用 `100dvh`；输入框字号不低于 16px。

## 包依赖方向

```
common   ← 无依赖（不得依赖 request / api / axios / UI 框架）
request  ← 框架无关（可独立演进，不依赖 api / react / UI）
api      ← 依赖 request
apps     ← 可依赖全部共享包
```

- 所有共享包不做预构建，`exports` 直接指向 `src/index.ts`，由 Vite 直接编译。
- 只能通过 `@education/xxx` 入口导入，禁止 `@education/xxx/src/...` 深层引用（ESLint 已约束）。

## 新增页面 / 模块

1. 在 `apps/<app>/src/pages/<page>/index.tsx` 新建页面，页面私有组件与 hooks 放同目录。
2. 在 `apps/<app>/src/app/router.tsx` 中注册路由（懒加载已封装 `withSuspense`）。
3. 接口函数与类型放到 `packages/api/src/<domain>.ts` 并从 `index.ts` 导出；在页面中通过 TanStack Query 的 `useQuery` / `useMutation` 调用。
4. 共享工具或 hooks 放 `packages/common/src`，保持与业务无关。

## 部署说明

- 三端独立构建产物在各自 `apps/<app>/dist`，可独立部署到不同域名或同域子路径。
- 子路径部署时修改该端 `VITE_PUBLIC_PATH`（必要时显式设置 `VITE_ROUTER_BASE`）。
- Nginx SPA 兜底：`try_files $uri $uri/ /index.html;`；`index.html` 不缓存，带 hash 的静态资源长缓存。
- 不同域名访问同一网关接口时需后端允许 CORS，或各端同源反向代理 `/api`。

## 暂未包含

无 Mock、无 `packages/ui`、无 SSR/SEO、未配置 CI、未做 i18n/PWA/微前端。业务模块按需扩展。
