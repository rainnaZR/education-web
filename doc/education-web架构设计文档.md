# education-web 架构设计文档

> 文档位置：`doc/education-web架构设计文档.md`
> 对应代码：`/Projects/education-web`
> 技术栈基线：React 18.3 + Vite 7 + TypeScript 5.9

## 1. 项目概述

### 1.1 业务范围

education-web 是教育项目的 Web 前端工程，包含三个相互独立的应用端：

| 应用 | 包名 | 面向用户 | 运行形态 | 本地端口 |
|---|---|---|---|---|
| admin-pc | `@education/admin-pc` | 平台管理员 | PC 浏览器 SPA | 5173 |
| student-pc | `@education/student-pc` | 学生（PC） | PC 浏览器 SPA | 5174 |
| student-h5 | `@education/student-h5` | 学生（手机） | 移动端 H5 SPA | 5175 |

### 1.2 关键约束

- **无 SEO / SSR 需求**：三端都是登录后使用的纯 SPA，不引入 Next.js / Umi 等服务端框架。
- **普通 token 登录**：登录成功后保存 token，请求头携带 `Authorization: Bearer <token>`，暂不接入 SSO / 刷新 token。
- **后端接口尚未就绪**：接口地址与 Swagger 暂缺，当前 `VITE_API_BASE_URL`、`VITE_PROXY_TARGET` 为占位配置；**不包含任何 Mock 逻辑**。
- **H5 目标机型**：iPhone 8（375×667，iOS 16.7）、iPhone 12（390×844）、iPhone 16（393×852）。以 iOS 16.4+ 为基线，故可使用 Tailwind v4；iPhone 8 需运行在 iOS 16.7。
- **独立部署**：三端独立构建、独立发布、独立回滚，可部署到不同域名或同域名子路径。

## 2. 总体架构

### 2.1 为什么选择 Monorepo

三端共享请求层、接口类型、存储封装和工程配置，但 UI 体系与发布节奏不同（PC 用 antd，H5 用 antd-mobile；管理端与学生端发布互不影响）。因此采用 **pnpm workspace + Turborepo**：

- `packages/*` 负责跨端复用，直接引用 TypeScript 源码，不做预构建；
- `apps/*` 独立开发、构建、部署；
- 根目录统一版本（catalog）、代码规范、任务编排和测试。

### 2.2 仓库结构

```
education-web/
├─ apps/
│  ├─ admin-pc/                  PC 管理端（端口 5173）
│  ├─ student-pc/                PC 学生端（端口 5174）
│  └─ student-h5/                H5 学生端（端口 5175）
│     └─ postcss.config.js       Tailwind v4 + px-to-viewport
├─ packages/
│  ├─ config/                    共享 ESLint / Vite 配置预设
│  ├─ common/                    storage、工具函数、常量
│  ├─ request/                   框架无关的 axios 封装
│  └─ api/                       接口模块与类型
├─ doc/                          项目文档
├─ .husky/pre-commit             提交前 lint-staged
├─ eslint.config.js              引入 @education/config/eslint
├─ pnpm-workspace.yaml           packages + catalog + onlyBuiltDependencies
├─ turbo.json                    build / typecheck / dev 任务
├─ tsconfig.base.json            共享编译选项与路径映射
├─ vitest.config.ts              单元测试配置
├─ package.json                  根脚本、依赖、lint-staged
├─ .nvmrc / .editorconfig / .gitignore / .gitattributes / .prettierrc
└─ README.md
```

### 2.3 包依赖关系

```
@education/common   ← 无框架依赖（禁止依赖 request / api / axios / UI 框架）
@education/request  ← 只依赖 axios，保持框架无关
@education/api      ← 依赖 @education/request
@education/config   ← 仅工程配置预设（ESLint / Vite）
apps/*              ← 可依赖全部共享包
```

约束方式：

- 共享包 `exports` 直接指向 `./src/index.ts`，由 Vite 与 TS 直接编译源码，无 build 产物；
- `tsconfig.base.json` 与 Vite 预设均配置 `@education/*` 别名；
- ESLint `no-restricted-imports` 做边界保护：
  - app 只能从 `@education/xxx` 入口导入，禁止 `@education/xxx/src/...` 深层引用；
  - `common` 禁止依赖 request / api / axios / react / antd / antd-mobile；
  - `request` 禁止依赖 api / react / antd / antd-mobile。

### 2.4 共享包职责

| 包 | 职责 | 主要文件 |
|---|---|---|
| `@education/config` | 统一 ESLint flat config、Vite 配置工厂 `createAppConfig` | `eslint.js`、`vite.js`、`vite.d.ts` |
| `@education/common` | 带前缀的本地存储、路径工具、常量 | `storage.ts`、`utils.ts`、`constants.ts` |
| `@education/request` | axios 实例、拦截器、统一响应解包、错误归一化、401 并发去重 | `request.ts`、`errors.ts`、`types.ts` |
| `@education/api` | 按业务域组织的接口函数与类型（当前为 auth 占位） | `auth.ts`、`types.ts` |

## 3. 技术选型

| 类别 | 选型 | 说明 |
|---|---|---|
| 包管理 | pnpm 10.33.4 | workspace + `catalog:` 统一第三方版本；`onlyBuiltDependencies` 放行 esbuild |
| 任务编排 | Turborepo 2.x | 缓存 `build` / `typecheck`；`env: ["VITE_*"]`，`.env.*` 纳入 `globalDependencies` |
| 运行时 | Node >= 20.19.0 | `.nvmrc` 固定 20.19.0 |
| 基础框架 | React 18.3.1 + TypeScript 5.9 + Vite 7.3 | 三端统一版本 |
| 路由 | React Router v7（library 模式，`react-router` 包） | `createBrowserRouter` + 懒加载 + 守卫 + `basename` |
| 服务端状态 | TanStack Query v5 | `retry: 1`、`staleTime: 30s`、关闭窗口聚焦重取 |
| 客户端状态 | Zustand v5 | 仅在 `stores/auth.ts` 保存 token / user |
| 请求 | axios 封装于 `packages/request` | 不直接暴露给页面 |
| PC UI | antd 5 + `@ant-design/cssinjs`（`StyleProvider layer`）+ `@ant-design/icons` | 管理端、PC 学生端 |
| H5 UI | antd-mobile 5 | 预编译普通 CSS，通过 `--adm-*` 变量定制 |
| 原子化样式 | Tailwind v4 | PC 端 `@tailwindcss/vite`；H5 端 `@tailwindcss/postcss` |
| H5 适配 | `postcss-px-to-viewport-8-plugin` + 动态根字号 | 375 设计稿；详见 6.3 |
| 测试 | Vitest 4 + jsdom 26 + Testing Library | jsdom 锁定 26.x 以兼容 Node 20 |
| 规范 | ESLint 9 flat + Prettier 3 + husky 9 + lint-staged | 提交前自动修复与格式化 |

## 4. 应用内部架构

### 4.1 目录约定

```
apps/<app>/src/
├─ app/
│  ├─ router.tsx        路由表、懒加载、basename
│  ├─ providers.tsx     Provider 层叠
│  ├─ queryClient.ts    QueryClient 单例
│  ├─ theme.ts          antd 主题 token（PC）
│  ├─ message.ts        antd App.useApp() message 桥接（PC）
│  └─ request.ts        configureRequest 注入各端回调
├─ components/          AuthGuard / ErrorBoundary / RouteError / PageLoading
├─ layouts/             AdminLayout / StudentLayout / MobileLayout
├─ pages/
│  ├─ login/index.tsx
│  ├─ home/index.tsx
│  └─ error/{Forbidden,NotFound}.tsx
├─ stores/auth.ts
├─ styles/index.css
├─ main.tsx
└─ env.d.ts
```

页面私有组件、hooks 直接放在对应 `pages/<page>/` 目录；跨页面复用时再上移到 `src/components`、`src/hooks`、`src/stores`。接口函数统一放在 `packages/api`。

### 4.2 启动与 Provider 层叠

三端启动顺序（`src/main.tsx`）：

```
setupRequest()                         // 先完成请求层配置
createRoot(...).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>
)
```

PC 端 Provider 结构（`admin-pc` / `student-pc`）：

```
StyleProvider layer
└─ ConfigProvider theme + zhCN
   └─ AntdApp
      ├─ AntdBridge（App.useApp() → setMessageApi）
      └─ QueryClientProvider
         └─ ErrorBoundary
            └─ RouterProvider
```

- `StyleProvider layer` 让 antd 的 cssinjs 样式落在 `@layer antd` 中，Tailwind 的 `utilities` 层可确定性覆盖 antd 样式。
- antd 提示消息使用 `App.useApp()` 动态实例，不使用静态方法，保证读取主题上下文。

H5 端 Provider 结构：

```
ConfigProvider（antd-mobile zhCN）
└─ QueryClientProvider
   └─ ErrorBoundary
      └─ RouterProvider
```

H5 入口额外执行 `import 'antd-mobile/es/global'`，再引入本端 `styles/index.css`（详见 6.2）。

### 4.3 路由设计

| 路径 | 页面 | 鉴权 |
|---|---|---|
| `/login` | 登录页（`pages/login`） | 否 |
| `/` | 主布局 + 首页（懒加载） | 是，经 `AuthGuard` |
| `/403` | 无权限页 | 是 |
| `*` | 404 页 | 否 |

- 所有页面通过 `React.lazy` + `Suspense`（`PageLoading`）懒加载。
- `basename` 取 `VITE_ROUTER_BASE || VITE_PUBLIC_PATH || '/'`，经 `normalizeBasePath` 归一化；根路径传 `undefined`。
- 路由级异常由 `errorElement: <RouteError />` 兜底；应用级异常由 `ErrorBoundary` 兜底。
- `AuthGuard` 无 token 时重定向 `/login?redirect=<encodeURIComponent(pathname+search)>`。
- 登录成功回跳前用 `isSafeInternalPath` 校验：仅允许以单个 `/` 开头的站内路径，拒绝 `//...`、`/\...`、绝对 URL 与 `javascript:`。

### 4.4 状态管理

- **服务端状态**：TanStack Query，页面或后续 `hooks/` 中使用 `useQuery` / `useMutation`。
- **客户端状态**：Zustand `useAuthStore`，包含 `token`、`user` 及 `setToken` / `setUser` / `clearAuth`，初始化时从带前缀的 storage 恢复。
- **请求层不直接依赖 store / router**：由 `src/app/request.ts` 的 `setupRequest()` 注入 `getToken`、`onAuthorized`、`onError`。

## 5. 请求与鉴权架构

### 5.1 配置注入

`configureRequest`（`packages/request/src/request.ts`）支持参数：

| 参数 | 说明 |
|---|---|
| `baseURL` | 接口基础路径，来自 `import.meta.env.VITE_API_BASE_URL` |
| `getToken` | 取当前端 token |
| `onUnauthorized` | 401 / 登录失效回调（已并发去重） |
| `onError` | 统一错误提示：PC 接 `messageApi.error`，H5 接 `Toast.show` |
| `isSuccess` | 业务成功判定，默认 `code === 0 \|\| code === '0'` |
| `tokenHeader` | 默认 `Authorization` |
| `tokenPrefix` | 默认 `'Bearer '` |
| `timeout` | 默认 15000ms |

各端 `src/app/request.ts` 中：

```ts
configureRequest({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  getToken,
  onUnauthorized: () => {
    useAuthStore.getState().clearAuth()
    queryClient.clear()
    // PC: messageApi?.error(...)；H5: Toast.show(...)
    const { pathname, search } = router.state.location
    if (pathname !== '/login') {
      const redirect = encodeURIComponent(`${pathname}${search}`)
      void router.navigate(`/login?redirect=${redirect}`, { replace: true })
    }
  },
  onError: (error) => {
    // PC: messageApi?.error(error.message)；H5: Toast.show(error.message)
  },
})
```

### 5.2 响应与错误处理

- **统一响应结构**：`{ code, data, message }`。响应成功解包返回 `data`；若实际后端格式不同，仅需调整 `isSuccess` / 解包约定（集中在 request 包）。
- **空响应**：204、`null`、`undefined`、`''` 均返回 `undefined`（兼容 DELETE 等）。
- **非包装结构**：直接返回原始响应数据。
- **错误对象 `AppError`**：`kind` 取值 `business | http | network | timeout | canceled | unknown`，附带 `code`、`status`、`cause`。
- **取消请求**：`kind === 'canceled'` 不触发 `onError`。
- **401 处理**：
  - 请求可传 `skipAuthRedirect: true`（登录接口已使用），此时 401 不跳转、不触发 `onUnauthorized`，走普通错误提示；
  - 普通请求 401 首次触发 `onUnauthorized`，1.5s 内并发 401 只触发一次；
  - 401 不额外触发 `onError`，避免与 `onUnauthorized` 中的提示重复。
- **其他选项**：`skipErrorNotify: true` 可关闭单次请求的全局错误提示。

### 5.3 登录流程

```
登录页提交
  └─ useMutation → api.login(params)  [skipAuthRedirect: true]
       ├─ 成功：setToken(data.token) / setUser(data.user) 写 storage + store
       │        → Toast/message 提示 → isSafeInternalPath(redirect) ? redirect : '/'
       └─ 失败：request 层归一化 AppError → onError 统一提示；onUnauthorized 不触发
```

### 5.4 本地存储隔离

`createStorage(prefix)` 封装 JSON 序列化与异常容错，key 统一加前缀：

| 应用 | 前缀 | 实际 key 示例 |
|---|---|---|
| admin-pc | `edu_admin_` | `edu_admin_token`、`edu_admin_user` |
| student-pc | `edu_student_pc_` | `edu_student_pc_token`、`edu_student_pc_user` |
| student-h5 | `edu_student_h5_` | `edu_student_h5_token`、`edu_student_h5_user` |

同域名子路径部署下 `localStorage` 共享，前缀可避免三端登录态互相覆盖；`clear()` 只清理当前前缀。

## 6. 样式与主题架构

### 6.1 Tailwind v4 与组件库共存

**PC 端（antd）**：

- `vite.config.ts` 使用 `@tailwindcss/vite` 插件；
- `styles/index.css` 声明层顺序：

```css
@layer theme, base, antd, components, utilities;
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/utilities.css' layer(utilities);
@source '../../../../packages/common/src';
@source '../../../../packages/api/src';
```

- **不引入 preflight**，在 `@layer base` 手写最小 reset：`box-sizing: border-box`、`border: 0 solid`（保证 Tailwind border 工具类生效）、`body` 边距 / 字体、媒体元素、表单继承、链接样式。
- 设计 token 在 `@theme` 中定义（`--color-primary`、`--color-primary-hover`、`--color-page-bg`、`--radius-card`），与 `src/app/theme.ts` 的 antd `ThemeConfig` 主色保持一致。
- `<StyleProvider layer>` 将 antd 样式放入 `@layer antd`，因此工具类无需 `!important` 即可覆盖组件样式。

**H5 端（antd-mobile）**：

- antd-mobile 5 使用预编译的普通 CSS（非 cssinjs），**没有 StyleProvider**，其样式为 unlayered，优先级高于任意 `@layer`；
- 因此 antd-mobile 主题通过 unlayered 的 CSS 变量覆盖：

```css
:root {
  --adm-color-primary: #1677ff;
  --adm-color-success: #00b578;
  --adm-color-warning: #ff8f1f;
  --adm-color-danger: #ff3141;
  --adm-font-family: ...;
}
```

- 这些覆盖必须保持**无 `@layer` 包裹**，并保证在 `antd-mobile/es/global` 之后引入，才能覆盖组件库默认值；
- 布局、间距、颜色等 Tailwind 工具类可正常使用；确实需要覆盖 antd-mobile 组件自身定义过的属性时，使用 Tailwind v4 的 important 语法（如 `bg-primary!`）。

### 6.2 H5 入口样式顺序

```
src/main.tsx
├─ import 'antd-mobile/es/global'     // 组件库基础样式与默认 CSS 变量
└─ import '@/styles/index.css'        // Tailwind theme/utilities、base reset、--adm-* 覆盖
```

`index.html` viewport 使用 `width=device-width, initial-scale=1.0, viewport-fit=cover`，不锁缩放。

### 6.3 H5 移动适配方案（iPhone 8 / 12 / 16）

采用 **动态根字号（rem 体系）+ px-to-viewport（px 体系）** 的混合方案：

1. **动态根字号**（在 `@layer base` 内）：

```css
html {
  font-size: calc(100vw / 375 * 16); /* 构建压缩后等价于 4.26667vw */
}
@media (min-width: 480px) {
  html {
    font-size: 128%; /* 封顶 20.48px；不用 px 写，避免被 px-to-viewport 转换 */
  }
}
```

   - 375 基准下 `1rem = 16px`；iPhone 8 = 16px，iPhone 12 ≈ 16.64px，iPhone 16 ≈ 16.77px；
   - Tailwind v4 默认 spacing / 字号使用 rem，随根字号等比缩放。

2. **px 转 vw**（`apps/student-h5/postcss.config.js`）：

```js
'postcss-px-to-viewport-8-plugin': {
  viewportWidth: 375,
  unitPrecision: 5,
  viewportUnit: 'vw',
  fontViewportUnit: 'vw',
  minPixelValue: 2,        // 1px/2px 细线保留 px
  mediaQuery: true,        // 关键配置，见下方说明
  selectorBlackList: ['.ignore-vw'],
}
```

   - PostCSS 插件顺序：`@tailwindcss/postcss` 先展开生成工具类与 `@theme`，再由 px-to-viewport 转换；
   - **关键坑点**：`postcss-px-to-viewport-8-plugin` 的 `validateParams` 会跳过父级 at-rule 带 params 的规则，Tailwind v4 产物全部位于 `@layer` 中，默认会被全部跳过。必须设置 `mediaQuery: true`，`@layer` 内的工具类（任意 px 值、`@theme` 中的 px token、shadow 等）才会被转换；rem 类工具类不受影响。
   - 构建产物验证：`--radius-card: 12px → 3.2vw`、shadow 3px → 0.8vw，1px/2px 边框保留 px，`--spacing: .25rem` 保持 rem。

3. **其他 iOS 适配**：
   - 高度使用 `100dvh`（`min-h-[100dvh]`），避免 Safari 地址栏导致 `100vh` 溢出；
   - 顶部安全区：antd-mobile `<SafeArea position="top" />` / `env(safe-area-inset-top)`；底部安全区：`<SafeArea position="bottom" />`（iPhone 12/16 刘海与底部横条，iPhone 8 自动为 0）；
   - 输入框字号不低于 16px：全局 `input, textarea { font-size: 1rem }`（375 基准 = 16px），antd-mobile 输入组件默认 17px，避免聚焦自动放大；
   - 按钮 `touch-action: manipulation`；Tailwind v4 的 hover 变体默认仅在支持悬停的设备生效。

### 6.4 设计 Token 映射

| Token | CSS `@theme`（PC / H5） | antd Token（PC `theme.ts`） |
|---|---|---|
| 主色 | `--color-primary: #1677ff` | `token.colorPrimary: '#1677ff'` |
| 主色 hover | `--color-primary-hover: #4096ff` | 由 antd 算法派生 |
| 页面背景 | `--color-page-bg: #f5f7fa`（H5 为 `#f5f5f5`） | `token.colorBgLayout: '#f5f7fa'` |
| 圆角 | `--radius-card: 8px`（H5 为 `12px`，转 3.2vw） | `token.borderRadius: 8` |

## 7. 构建与工程化

### 7.1 Vite 共享预设（`packages/config/vite.js`）

`createAppConfig({ port, plugins })` 统一处理：

- `base`：读取 `VITE_PUBLIC_PATH`
- `resolve.alias`：`@ → app/src`，`@education/{common,request,api} → packages/*/src/index.ts`
- `server.port` + `strictPort` + `host: true`
- 开发代理：仅当 `VITE_PROXY_TARGET` 非空且 `VITE_API_BASE_URL` 以 `/` 开头时注册代理，否则不注册，避免连接无效目标报错
- `build.target: 'es2022'`，`sourcemap` 由 `VITE_BUILD_SOURCEMAP` 控制
- `preview.port` 与 dev 一致

### 7.2 根脚本

| 脚本 | 说明 |
|---|---|
| `pnpm dev:admin` / `dev:student` / `dev:h5` | 启动单端开发服务（通过 `pnpm --filter`） |
| `pnpm build` | Turborepo 并行构建三端 |
| `pnpm build:admin` / `build:student` / `build:h5` | 单端构建 |
| `pnpm typecheck` | Turborepo 对三端执行 `tsc --noEmit` |
| `pnpm lint` | 全仓库 ESLint `--max-warnings 0` |
| `pnpm test` | Vitest 单测（common、request） |
| `pnpm check` | typecheck + lint + test |
| `pnpm format` / `format:check` | Prettier 格式化 / 校验 |

### 7.3 质量工具

- **ESLint 9 flat config**：`@eslint/js` recommended + `typescript-eslint` recommended + `react-hooks` recommended + `react-refresh`；`router.tsx` 关闭 `react-refresh/only-export-components`；包边界规则见 2.3。
- **Prettier**：单引号、分号、宽度 100、trailingComma all、LF；忽略 `doc`、`pnpm-lock.yaml`、构建产物。
- **husky + lint-staged**：`.husky/pre-commit` 执行 `pnpm exec lint-staged`；暂存区 TS/TSX 走 `eslint --fix` + `prettier --write`，其他格式走 `prettier --write`。
- **Vitest**：jsdom 环境，setup 引入 `@testing-library/jest-dom/vitest`；别名指向共享包源码；用例覆盖：
  - `common`：`normalizeBasePath`、`isSafeInternalPath`、`createStorage` 前缀隔离 / clear / 异常容错；
  - `request`：响应解包、空响应、业务错误、网络错误归一化、并发 401 去重、`skipAuthRedirect`。

### 7.4 Turborepo

- `build`：依赖 `^build`，输出 `dist/**`，声明 `env: ["VITE_*"]`；
- `typecheck`：声明 `env: ["VITE_*"]`；
- `dev`：`cache: false`、`persistent: true`；
- `globalDependencies` 包含 `tsconfig.base.json` 与 `**/.env.*`，避免环境变更命中旧缓存。

### 7.5 环境变量

每个 app 各维护 `.env.development` / `.env.test` / `.env.production`，并在 `src/env.d.ts` 声明类型：

| 变量 | 说明 | 当前占位值 |
|---|---|---|
| `VITE_APP_TITLE` | 应用标题 | 各端名称 |
| `VITE_API_BASE_URL` | 接口前缀 | `/api` |
| `VITE_PROXY_TARGET` | 开发代理目标；空则不注册代理 | 空 |
| `VITE_STORAGE_PREFIX` | 存储前缀 | `edu_admin_` / `edu_student_pc_` / `edu_student_h5_` |
| `VITE_PUBLIC_PATH` | 部署 base 路径 | `/` |
| `VITE_ROUTER_BASE` | Router basename；空时由 `VITE_PUBLIC_PATH` 推导 | `/` |
| `VITE_BUILD_SOURCEMAP` | 可选，`true` 时产出 sourcemap | 未设置 |

## 8. 部署架构

- **独立构建与发布**：`pnpm build:<app>` 或 CI 中 `turbo run build --filter=<app>...`，产物位于 `apps/<app>/dist`。
- **独立域名或同域子路径**：
  - 独立域名：如 `admin.xxx.com`、`www.xxx.com`、`m.xxx.com`，`VITE_PUBLIC_PATH=/`；
  - 同域子路径：如 `/admin/`、`/student/`、`/h5/`，修改对应端 `VITE_PUBLIC_PATH`（必要时显式设置 `VITE_ROUTER_BASE`）。
- **Nginx SPA 兜底**：`try_files $uri $uri/ /index.html;`；`index.html` 不缓存，带 hash 的静态资源长缓存。
- **接口访问**：三端域名不同时，后端网关需允许对应 Origin 的 CORS，或各端通过同源反向代理 `/api` 转发。

## 9. 扩展指南

### 9.1 新增页面

1. 在 `apps/<app>/src/pages/<page>/index.tsx` 创建页面，页面私有组件与 hooks 放同目录；
2. 在 `apps/<app>/src/app/router.tsx` 注册路由（沿用 lazy + `withSuspense`），需要鉴权的放在 `AuthGuard` 子路由下；
3. 跨页面复用后再上移到 `src/components`、`src/hooks`、`src/stores`。

### 9.2 新增接口模块

1. 在 `packages/api/src/<domain>.ts` 中通过 `http.get/post/put/patch/delete` 定义函数与类型；
2. 从 `packages/api/src/index.ts` 导出；
3. 页面通过 `useQuery` / `useMutation` 调用；
4. 后端提供 OpenAPI 后可在此包预留的 `generated/` 目录接入 orval 生成。

### 9.3 新增共享能力

- 与框架业务无关的工具 / hooks / 常量放 `packages/common`，不得依赖 request、api、axios、UI 框架；
- 需要请求封装能力时优先完善 `packages/request`，保持依赖注入风格，不引入 UI 库；
- 若 `student-pc` 与 `student-h5` 复用的业务逻辑增多，再新增独立业务包（如 `packages/student-domain`），不要塞进 `common`。

## 10. 当前状态与已知限制

### 10.1 已验证

- `pnpm install` 成功（esbuild 构建脚本已放行，husky 已安装）；
- `pnpm typecheck`、`pnpm lint`（0 warning）、`pnpm test`（3 个文件 14 个用例）通过；
- `pnpm build` 三端构建成功；
- 三端 dev 冒烟：5173 / 5174 / 5175 返回 200；
- H5 产物 CSS 已验证：动态根字号 `4.26667vw`、`128%` 封顶、`@layer` 内工具类转 vw、1px/2px 细线保留、`--spacing` 保持 rem。

### 10.2 已知限制与后续方向

- **无后端与 Mock**：登录接口无法真实调用；本地查看页面需后端就绪或在浏览器控制台手动写入登录态（见 README / 开发说明）。
- **PC 端首包较大**：antd 入口主包约 820KB（gzip 约 270KB），有 Vite chunk 提示；后续可按需做 `manualChunks` 或页面级拆分。
- **暂未包含**：`packages/ui`、i18n、PWA、微前端、CI 流水线、SSO / 刷新 token、错误监控、Playwright 回归测试。
- **Tailwind 兼容性**：依赖 Safari 16.4+ / iOS 16.4+，如需支持 iOS 15 设备需回退 Tailwind 3.4。

## 11. 附录：关键设计决策记录

| 决策 | 选择 | 理由 |
|---|---|---|
| 仓库形态 | pnpm workspace + Turborepo | 三端共享代码但独立发布；比单包 `ENTRY` 切换解耦更彻底 |
| 后端框架 | Vite + React 18.3 SPA | 纯登录后系统无 SEO/SSR 诉求，React 18 与 antd 5 / antd-mobile 5 兼容最稳 |
| 共享包构建 | 直接引用 TS 源码 | 三端 Vite 直接编译，减少构建链路与 watch 维护成本 |
| 组件体系 | antd / antd-mobile 负责复杂组件，Tailwind 负责布局与视觉 | 兼顾 B 端交付效率与学生端界面可控性 |
| 样式层级 | PC 用 `@layer` + `StyleProvider layer`；H5 用 unlayered CSS 变量 | 分别适配 antd 的 cssinjs 与 antd-mobile 的静态 CSS |
| H5 适配 | 动态根字号 + px-to-vw 混合 | Tailwind v4 rem 体系与 antd-mobile px 体系在 375 基准对齐 |
| 请求层 | 依赖注入的框架无关封装 | 同一套逻辑适配 antd message 与 antd-mobile Toast |
| Mock | 不引入 Mock | 按项目约定，接口地址由环境变量注入 |
| 部署 | 三端独立构建部署 | 发布节奏、安全边界、回滚互不影响 |
