# 学生端 H5 功能蓝图 PRD

> 文档位置：`doc/学生端h5/功能蓝图PRD.md`
> 关联仓库：`education-web`（`apps/student-h5`，主开发）、`education-server`（接口）
> 关联文档：`doc/教育平台PRD.md`（平台 PRD）、`doc/架构设计文档.md`（技术架构）
> 产品定位：面向初中生的自用全学科学习平台（英语为其中一科）
> 文档范围：学生端 H5 页面框架、路由、组件、页面可开发规格、接口与验收
> 开发策略：**学生端 H5 全部按本规格重新开发，不保留旧 `/units` 等路由与旧页面结构，不做历史兼容**

---

## 1. 定位、边界与原则

- **角色**：学生（`STUDENT`），在手机 / iPad 使用 H5 学习
- **入口定位**：学生第一学习入口；`student-pc` 为 PC 大屏补充
- **核心主线**：系统性学习 + 错题复习闭环
- **不做**：商业化、会员付费、社交、排行榜、教师端、多租户、娱乐化、离线/PWA、AI 功能、旧路由兼容

### 设计原则

| 原则 | 说明 |
| --- | --- |
| 统一视觉风格 | 底栏、页面壳、卡片、间距、状态色、加载/空态/错误态全部统一 |
| 俏皮活泼 | 学科主题色 + 圆润卡片/图标 + 贴纸式徽章 + 亲切微文案；轻量动效与按压反馈，不用排行榜/重度游戏化 |
| 学科覆盖 | 全平台覆盖 9 个学科、不做分类层级；首页保留 9 学科醒目入口（图标 + 标题）负责快速进入，完整的当前学习与学科进度集中在学习 Tab，避免重复 |
| 通用内核 + 学科模板 | 全学科共用页面框架与学习内核；学科个性由静态配置驱动，不复制 9 套系统 |
| 英语模块隔离 | 单词记忆卡、听写、单词进度只归属英语学科 |
| 内容就绪优先 | 未录入内容的学科展示「建设中 / 暂无内容」，不出现死链和空白页 |
| 轻量专注 | 一屏完成核心学习动作，不堆砌无关信息 |
| 全新重构 | 旧 `student-h5` 页面/路由整体替换；新路由无 redirect、无旧链接兼容 |

---

## 2. 信息架构与页面框架

### 2.1 底部 4 个 Tab

| Tab | 路由 | 图标语义 | 职责 | 阶段 |
| --- | --- | --- | --- | --- |
| 首页 | `/` | home | 问候、今日概览（P1 完整）、**9 学科醒目入口（图标 + 标题，负责快速进入）**；不展示详细学习进度 | P0 |
| 学习 | `/subjects` | book | **学习中心（负责跟进进度与继续学习）**：当前 / 最近学习卡 + 各学科学习进度（进度条、当前单元、已学/待复习数）+ 快捷继续学习 / 进入单元 → 学科主页 / 单元 | P0 基础 / P1 全学科 |
| 复习 | `/review` | review | 每日复习任务、错题本、错题重做 | P0 页面壳 / P1 实现 |
| 我的 | `/me` | user | 学情概览（P1）、账号信息、退出登录 | P0 基础 / P1 完善 |

**TabBar 显隐规则（实现层，不依赖路由 meta 手工判断）**

- `TabLayout` 路由节点包裹一级页面：`/`、`/subjects`、`/review`、`/me`，只有这 4 个页面渲染 `<BottomTabBar />`
- 其余路由位于 `PageLayout` 节点：`/login`、`/subjects/:subject`、`/subjects/:subject/units`、`/subjects/:subject/units/:unitId`、记忆卡、听写、P1 学习/答题/错题等，**均不渲染 BottomTabBar**
- `BottomTabBar` 固定在视口底部，高度 `56px + env(safe-area-inset-bottom)`；页面内容与底部主操作需预留安全区间距

### 2.2 首页 9 学科醒目入口与学习 Tab 分工

- **首页负责“选学科 / 快速进入”**：保留 9 学科醒目入口（彩色圆润图标 + 学科标题 + 状态，3×3 网格），只做学科跳转入口；**不展示**当前 / 最近学习卡、各学科完整学习进度、快捷继续学习等详情
- **学习 Tab `/subjects` 负责“学习进度与继续学习”**：展示当前 / 最近学习卡、各学科学习进度（进度条、当前单元、已学 / 待复习数）与快捷「继续学习 / 进入单元」
- 两处职责不重复：首页负责快速进入学科，学习 Tab 负责跟进进度与继续学习
- 学科顺序与主题色固定（见 3.6 配置）：

| 顺序 | key | 名称 | 建议主题色 |
| --- | --- | --- | --- |
| 1 | `chinese` | 语文 | `#e5484d` |
| 2 | `math` | 数学 | `#1677ff` |
| 3 | `english` | 英语 | `#3b82f6` |
| 4 | `physics` | 物理 | `#7c3aed` |
| 5 | `chemistry` | 化学 | `#0f9d8a` |
| 6 | `biology` | 生物 | `#1a9e5c` |
| 7 | `history` | 历史 | `#b7791f` |
| 8 | `geography` | 地理 | `#0284c7` |
| 9 | `politics` | 道德与法治 | `#c2410c` |

- 点击首页学科网格卡片进入 `/subjects/:subject`；学习中心内点击学科卡头部同样进入 `/subjects/:subject`

### 2.3 导航与布局约定

- 一级页面顶部不显示返回按钮，由页面自行渲染标题区；二级页面统一 `PageLayout` + `PageHeader`（返回 + 标题 + 可选右侧操作）
- 返回行为固定回到逻辑上级，不依赖浏览器历史：
  - `/subjects/:subject` → 返回 `/subjects`
  - `/subjects/:subject/units` → 返回 `/subjects/:subject`
  - `/subjects/:subject/units/:unitId` → 返回 `/subjects/:subject/units`
  - `/subjects/english/units/:unitId/cards` / `dictation` → 返回 `/subjects/english/units/:unitId`
- 路由路径统一使用学科 `key`（英文标识），接口 `subject` 参数使用学科中文名称（`label`），由 `subjects.ts` 映射
- iPad 下 `PageContainer` 居中限宽（`max-width: 720px`），保持触控间距
- iPhone 8 / 12 / 16 不出现横向溢出；保留 `SafeArea`、`100dvh`、输入框字号 ≥16px

### 2.4 统一视觉与组件规范

- **设计 Token**：主色 `#1677ff`、页面背景 `#f5f5f5`、卡片白底、卡片圆角 `16px`、按钮/标签胶囊圆角、卡片内边距 `16px`、间距 4 的倍数、字号阶梯 12/14/16/20/24；可叠加强调色（如薄荷绿、暖黄、珊瑚橙）点缀当前/完成/待复习状态
- **状态色**：未学 `#8c8c8c`、学习中 `#1677ff`、已掌握 `#16a34a`、薄弱/错题 `#ea580c`
- **俏皮活泼风格**：学科图标块使用主题色/渐变与圆润造型；卡片使用柔和彩色阴影；进度条使用学科主题色并圆角化；用贴纸式小徽章展示「当前」「已完成」「待复习」；微文案亲切（如「今天也来学一点吧」「继续上次的学习」）；按压缩放 `active:scale-[0.98]`、完成轻量庆祝动效，尊重 `prefers-reduced-motion`；禁止排行榜、重度游戏化与过度闪烁，保证文字对比度与触控面积
- **通用组件放置**：`apps/student-h5/src/components/ui/`

| 组件 | Props（最小） | 说明 |
| --- | --- | --- |
| `PageHeader` | `title`, `backTo?: string`（不传则无返回）, `extra?: ReactNode` | 二级页顶部栏；返回用 `navigate(backTo, { replace: false })` 指向逻辑上级 |
| `PageLayout` | `title`, `backTo`, `extra`, `children`, `footer?: ReactNode` | `PageHeader` + 可滚动内容区 + 底部固定操作区（适配安全区） |
| `PageContainer` | `children`, `className?` | 内容最大宽度 `720px` 居中，左右 `16px`，底部预留安全区 |
| `SectionCard` | `title?`, `extra?`, `children`, `onClick?` | 白色圆角卡片，统一点击反馈 |
| `SubjectIcon` | `subjectKey`, `size?: number` | 本地 SVG 图标集 + 学科主题色背景，不新增图标依赖 |
| `BottomTabBar` | `activeKey: 'home'\|'learn'\|'review'\|'me'` | 4 Tab 切换；基于 antd-mobile TabBar 或自绘固定底栏，需处理安全区 |
| `EmptyState` | `title`, `description?`, `actionText?`, `onAction?` | 空数据/未开放统一占位 |
| `LoadingState` | `variant?: 'list'\|'card'\|'cards'` | 骨架屏/加载态，不使用空白屏 |
| `ErrorState` | `message?`, `onRetry` | 请求失败展示与重试按钮 |
| `MasteryTag` | `mastery: 0\|1\|2\|3`, `subjectKey`, `size?` | 四级掌握度标签，文案按学科模板切换 |

- **页面模式**：列表页 = 标题 + 筛选/入口 + 卡片列表；详情页 = 概览卡 + 模块入口 + 内容列表；学习/答题页 = 顶部进度 + 主体内容 + 底部主操作

---

## 3. 学习方式总体设计

### 3.1 三层结构

```mermaid
flowchart TB
    Kernel["统一学习内核（全学科共用）<br/>统一视觉 · 底部导航 · 学科主页 · 单元<br/>知识点 / 内容 · 练习 · 学习记录<br/>错题本 · 每日复习 · 学情统计"]

    Kernel --> Template["学科学习模板（每个学科一份静态配置）<br/>图标 / 主题色 · 模块入口清单<br/>内容展示形态 · 可用题型 · 掌握度名称"]

    Template --> Special["学科专项组件（按需建设）<br/>英语：单词记忆卡 / 听写<br/>语文：古诗文背诵 / 写作<br/>数学：计算 / 解答过程<br/>理化：实验 / 方程式 / 计算"]

    classDef kernel fill:#e6f4ff,stroke:#1677ff,color:#0958d9
    classDef template fill:#fff7e6,stroke:#fa8c16,color:#ad4e00
    classDef special fill:#f6ffed,stroke:#52c41a,color:#237804
    class Kernel kernel
    class Template template
    class Special special
```

### 3.2 统一与差异边界

| 层次 | 内容 | 处理方式 |
| --- | --- | --- |
| 统一内核 | 视觉规范、底部导航、学科主页、单元列表/详情、内容层级主干、学习记录、错题本、每日复习、学情统计、状态反馈 | 全学科复用同一套页面与数据结构 |
| 学科模板 | 学科图标/颜色、模块入口、内容展示标签、可用练习题型、掌握度名称 | `packages/common/src/subjects.ts` 静态配置 |
| 学科专项 | 英语单词/听写、语文背诵/写作、数学计算/解答、理化实验等 | 按实际使用频率逐个实现组件 |

### 3.3 各学科学习形态

| 学科 | 学习方式 | 主要练习 |
| --- | --- | --- |
| 语文 | 知识点 + 字词 + 古诗文背诵 + 阅读 + 写作 | 选择、填空、阅读、写作 |
| 数学 | 知识点 + 公式 + 例题 | 选择、填空、计算 / 解答 |
| 英语 | 知识点 + **单词记忆卡 + 听写** + 语法 + 阅读 / 写作 / 听力 | 拼写、听写、选择、填空、阅读 |
| 物理 | 知识点 + 公式 + 实验 | 选择、填空、计算、实验题 |
| 化学 | 知识点 + 方程式 + 实验 | 选择、填空、方程式、计算 |
| 生物 | 知识卡片 + 识图 | 选择、判断、识图 |
| 历史 | 时间轴 + 事件卡片 | 选择、材料题 |
| 地理 | 知识点 + 地图 / 图册 | 选择、读图题 |
| 道德与法治 | 观点卡片 + 时政 | 选择、情境题、材料题 |

### 3.4 掌握度口径映射

| 统一取值 | 通用学科展示 | 英语单词展示 | 状态色 |
| --- | --- | --- | --- |
| 0 | 未学 | 未学 | 灰 |
| 1 | 理解 | 认识 | 蓝 |
| 2 | 会做 | 会拼 | 绿 |
| 3 | 熟练 | 会用 | 绿（加深） |

- 当前后端 `vocabulary_learning.mastery` 语义：0 未学 / 1 认识 / 2 会拼 / 3 会用；P0 英语继续复用
- 通用学科文案由 `SubjectConfig.masteryLabels` 提供，`MasteryTag` 统一渲染
- 复习间隔统一口径 1 / 2 / 4 / 7 / 15 天（P1 复习引擎实现）

### 3.5 英语模块隔离规则

- 单词记忆卡、听写、单词进度、掌握度只挂载在英语学科入口下
- 通用组件不写死英语文案（如「单词数」「先记单词再听写」使用学科配置或通用文案）
- 非英语学科不展示单词进度、记忆卡入口、听写入口
- 路由守卫：访问 `/subjects/:subjectKey/...` 时若 `subjectKey !== 'english'`，直接渲染 404（或跳回对应单元详情），不加载单词接口
- 数据边界：`study_unit` 全学科共用；`vocabulary` / `vocabulary_learning` 仅服务英语

### 3.6 学科模板配置（实现规格）

新增 `packages/common/src/subjects.ts`，作为学科唯一数据源（旧 `SUBJECT_OPTIONS` / `ENGLISH_SUBJECT` 在全面重构中移除，不在 H5 保留兼容层）：

```ts
export type SubjectKey =
  | 'chinese' | 'math' | 'english' | 'physics' | 'chemistry'
  | 'biology' | 'history' | 'geography' | 'politics'

export type SubjectModuleKey =
  | 'units'        // 单元列表/学习（P0 全学科）
  | 'wordCards'    // 单词记忆卡（仅英语）
  | 'dictation'    // 听音写词（仅英语）
  | 'knowledge'    // 知识点学习（P1）
  | 'practice'     // 单元练习（P1）

export interface SubjectConfig {
  key: SubjectKey
  label: string                                  // 中文名称，同时作为接口 subject 参数
  order: number
  color: string                                  // 主题色 #RRGGBB
  iconKey: string                                // SubjectIcon 内部映射
  modules: readonly SubjectModuleKey[]           // 学科主页展示的模块入口
  masteryLabels: readonly [string, string, string, string] // 0..3 展示文案
  quickCreatePlaceholder?: string                // 无内容时提示文案
}

export const SUBJECTS: readonly SubjectConfig[] = [/* 9 科按 2.2 顺序定义 */]

export const SUBJECT_MAP: Record<SubjectKey, SubjectConfig> = /* key 映射 */
export function resolveSubject(key: string): SubjectConfig | undefined
export function findSubjectByLabel(label: string): SubjectConfig | undefined
```

- `SubjectIcon` 图标文件放 `apps/student-h5/src/components/icons/subjects/`，按 `iconKey` 懒加载或静态映射（P0 用本地 SVG，不新增依赖）
- 仅英语配置 `modules: ['units', 'wordCards', 'dictation']`；其他学科 P0 配置 `modules: ['units']`
- 学科 `available`（是否有内容）由接口返回的单元数量实时决定，不写进静态配置

---

## 4. 目标 H5 总体功能蓝图

```mermaid
flowchart TB
    H5["student-h5 学生学习端<br/>统一视觉规范 · 手机 / iPad"]

    H5 --> T1["首页 /"]
    H5 --> T2["学习 /subjects"]
    H5 --> T3["复习 /review"]
    H5 --> T4["我的 /me"]

    subgraph TabHome["首页"]
        H1["今日概览<br/>P1 待学·待复习·完成进度"]
        H2["9 学科醒目入口<br/>图标 + 名称 + 单元数/暂无内容"]
    end

    subgraph TabLearn["学习 · 学习中心"]
        L0["/subjects 学习中心<br/>当前 / 最近学习卡 + 各学科进度卡<br/>进度条 · 当前单元 · 已学/待复习 · 待复习数"]
        L1["快捷继续学习 / 进入单元"]
        L2["/subjects/:subject 学科主页"]
        L3["/subjects/:subject/units 单元列表"]
        L4["/subjects/:subject/units/:unitId 单元详情"]
        L5["英语专属模块<br/>单词记忆卡 / 听音写词"]
        L6["知识点学习 / 通用练习（P1）"]
    end

    subgraph TabReview["复习（P1）"]
        R1["每日复习任务<br/>1/2/4/7/15 天"]
        R2["错题本<br/>学科/单元/错因筛选"]
        R3["错题重做"]
    end

    subgraph TabMine["我的"]
        M1["用户信息卡"]
        M2["学情概览（P1）"]
        M3["账号设置 / 退出登录"]
    end

    T1 --> H1
    T1 --> H2

    T2 --> L0
    L0 --> L1
    L1 --> L4
    L0 --> L2
    L2 --> L3
    L3 --> L4
    L4 --> L5
    L4 --> L6

    T3 --> R1
    T3 --> R2
    T3 --> R3

    T4 --> M1
    T4 --> M2
    T4 --> M3

    H2 --> L2
```

---

## 5. 全学科能力蓝图

```mermaid
flowchart BT
    Common["全学科通用能力<br/>统一页面风格 · 底部导航 · 学科主页<br/>单元管理 · 知识点学习 · 通用练习<br/>错题本 · 每日复习 · 学情统计"]

    Common --> Chinese["语文"]
    Common --> Math["数学"]
    Common --> English["英语"]
    Common --> Physics["物理"]
    Common --> Chemistry["化学"]
    Common --> Biology["生物"]
    Common --> History["历史"]
    Common --> Geography["地理"]
    Common --> Politics["道德与法治"]

    subgraph EnglishOnly["英语专属（仅英语学科）"]
        E1["单词列表预览"]
        E2["单词记忆卡<br/>英→中 · 中→英"]
        E3["听音写词"]
        E4["单词掌握度"]
    end

    English --> EnglishOnly
```

---

## 6. 目标页面结构与路由规格

### 6.1 页面结构图

```mermaid
flowchart LR
    Login["/login 登录"] --> TabLayout["TabLayout（含 BottomTabBar）"]

    TabLayout --> Home["/ 首页"]
    TabLayout --> Subjects["/subjects 学科列表"]
    TabLayout --> Review["/review 复习"]
    TabLayout --> Me["/me 我的"]

    Home --> SubjectHome["/subjects/:subject 学科主页"]
    Subjects --> SubjectHome
    SubjectHome --> Units["/subjects/:subject/units 单元列表"]
    SubjectHome --> UnitDetail["当前单元 → 单元详情"]
    Units --> UnitDetail["/subjects/:subject/units/:unitId 单元详情"]
    UnitDetail --> Cards["/subjects/english/units/:unitId/cards"]
    UnitDetail --> Dictation["/subjects/english/units/:unitId/dictation"]
    UnitDetail --> Knowledge["/subjects/:subject/units/:unitId/knowledge（P1）"]
    UnitDetail --> Practice["/subjects/:subject/units/:unitId/practice（P1）"]
    Review --> ReviewTask["每日复习任务（P1）"]
    Review --> WrongBook["错题本 → 重做（P1）"]
    Me --> Stats["学情统计（P1）"]
```

### 6.2 路由清单（P0 必做 + P1 预留）

| 路由 | 页面 | 布局 | 阶段 | 守卫/说明 |
| --- | --- | --- | --- | --- |
| `/login` | 登录页 | 独立全屏 | P0 | 无需登录；已登录访问则跳 `/` |
| `/` | 首页 | `TabLayout` | P0 | 需登录 |
| `/subjects` | 学习中心（当前/最近学习 + 学科进度） | `TabLayout` | P0 | 需登录 |
| `/review` | 复习页 | `TabLayout` | P0 壳 / P1 实现 | 需登录；P0 展示 `EmptyState` 占位 |
| `/me` | 我的 | `TabLayout` | P0 基础 | 需登录 |
| `/subjects/:subject` | 学科主页 | `PageLayout` | P0 | `subject` 必须为合法 key，否则 404 |
| `/subjects/:subject/units` | 单元列表 | `PageLayout` | P0 | 非法 subject 404 |
| `/subjects/:subject/units/:unitId` | 单元详情 | `PageLayout` | P0 | 单元不存在/不属于该学科 → 404/空态 |
| `/subjects/english/units/:unitId/cards` | 单词记忆卡 | `PageLayout`（独立学习壳） | P0 | 仅 english；非法 subject 访问直接 404 |
| `/subjects/english/units/:unitId/dictation` | 听音写词 | `PageLayout`（独立学习壳） | P0 | 仅 english |
| `/subjects/:subject/units/:unitId/knowledge` | 知识点学习 | `PageLayout` | P1 | 待知识点模型与接口就绪 |
| `/subjects/:subject/units/:unitId/practice` | 单元练习 | `PageLayout` | P1 | 待题库接口就绪 |
| `/practice/:sessionId` | 答题页 | 独立答题壳 | P1 | 待练习接口就绪 |
| `/wrong-questions`、`/wrong-questions/:id` | 错题本 | `PageLayout` | P1 | 待错题接口就绪 |
| `/403` | 无权限页 | 独立全屏 | P0 | 需登录 |
| `*` | 404 页 | 独立全屏 | P0 | — |

> 本版本为全新路由体系，**不设置旧 `/units`、`/units/:unitId` 等路由的 redirect**；全球唯一的单元入口为 `/subjects/:subject/units`。

### 6.3 布局规格

#### 6.3.1 `TabLayout`

```text
<div class="flex min-h-[100dvh] flex-col bg-[#f5f5f5]">
  <main class="flex-1 pb-[calc(56px+env(safe-area-inset-bottom)+12px)]"><Outlet /></main>
  <BottomTabBar activeKey={...} />
</div>
```

- 顶部可复用 `SafeArea position="top"`；一级页面顶部标题由各页面自行渲染（首页问候、其他页标题）
- `BottomTabBar`：4 项固定底栏，图标 24px + 文案 10-12px，激活色 `#1677ff`，未激活 `#8c8c8c`；点击切换路由（`replace: false` 保留各自 Tab 浏览记录可选）
- 活跃判断：`/` 精确匹配；`/subjects`、`/review`、`/me` 按路径前缀匹配（但一级 TabLayout 只承载一级路由）

#### 6.3.2 `PageLayout`

```text
<div class="flex min-h-[100dvh] flex-col bg-[#f5f5f5]">
  <PageHeader title={title} backTo={backTo} extra={extra} />
  <PageContainer class="flex-1"><Outlet 或 children /></PageContainer>
  {footer && <div class="sticky bottom-0 bg-white px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-2px_8px_rgba(0,0,0,0.04)]">{footer}</div>}
</div>
```

- `PageHeader` 固定在顶部（`sticky top-0 z-10`），包含顶部安全区，高 44px 主题栏
- 详情页底部主操作（如「开始记忆卡」「开始听音写词」）使用 `footer` 固定操作条，避免在滚动内容里被遮挡
- 学习页（记忆卡/听写）使用相同壳，但内容区可独立滚动，底部操作区为自评/提交按钮

### 6.4 页面详细规格

#### 6.4.1 登录页 `/login`

- **组成**：品牌标题「学生学习平台」、副标题、账号输入（`autoComplete=username`）、密码输入（`type=password`、`autoComplete=current-password`）、登录按钮（loading 态）
- **交互**：
  - 前端校验非空；提交调用 `login()`；成功后写入 token/user 到 `edu_student_h5_` 前缀 storage 与 auth store，跳转经 `isSafeInternalPath` 校验的 `redirect`，否则 `/`
  - 失败由请求层统一 Toast，不重复提示
- **样式**：白底全屏、顶部/底部 SafeArea；输入框字号 ≥16px；不锁页面缩放

#### 6.4.2 首页 `/`

- **页面定位**：学生的「选学科 / 快速进入」入口；首页保留 9 学科醒目入口，展示完整学习进度不属于首页职责
- **结构（从上到下）**
  1. 问候区：`你好，{name}` + 俏皮亲切副文案（有内容「今天也来学一点吧」/ 无内容「暂无学习内容，等待家长添加」）
  2. 今日概览（P1）：待学 / 待复习 / 完成进度三格统计；P0 接口未接入时不展示假数据
  3. `SectionCard`「按学科学习」：9 学科 **3×3 醒目网格卡片**（彩色圆润 `SubjectIcon` + 学科名 + `N 个单元` / `暂无内容`），作为首页核心入口、醒目易点；点击 → `/subjects/:key`
- **不放在首页**：当前 / 最近学习卡、各学科进度条/当前单元/已学待复习数、快捷继续学习/进入单元 → 统一放学习 Tab
- **数据**：`useQuery(['student','units'], fetchStudentUnits)`；按 `subject` 分组计数
- **状态**：
  - loading：骨架屏（问候区固定 + 学科网格占位）
  - error：`ErrorState` + 重试
  - empty（无任何单元）：保留 9 学科醒目网格（均显示「暂无内容」），顶部展示活泼空态文案「暂无学习内容，等待家长在管理端添加内容」
- **不允许**：显示今日任务数字当 P1 未接入时不得伪造 0/假数据

#### 6.4.3 学习 Tab：学习中心 `/subjects`

- **页面定位**：学习中心，聚焦**当前 / 最近学习与各学科学习进度**，与首页的「选学科」入口区分
- **顶部**：标题「学习」，副标题俏皮文案（如「跟上每一科的进度」）
- **结构（从上到下）**
  1. **当前 / 最近学习卡**（有单元时展示）：当前或最近单元（学科 · 学期 · 第 N 单元 · 标题 + `当前` 徽章）；进度条 + 已学/已掌握数；快捷按钮「继续学习」→ `/subjects/:subjectKey/units/:unitId`，「进入单元」→ `/subjects/:subjectKey/units`；当前单元取 `isCurrent === true` 优先，否则首个单元兜底；P1 接入真实最近学习记录
  2. **各学科学习进度卡**（9 个学科平铺，单列列表，学科顺序固定、不做分类）：
     - 头部：学科主题色 `SubjectIcon` + 学科名 + 状态小徽章（在学 / 暂无内容）
     - 进度条：有真实数据时展示学科主题色进度条；英语按 `studiedCount / vocabularyCount` 计算；其他学科暂无数据时展示建设中提示，不显示假进度
     - 当前单元行：`当前单元：第 N 单元 · 标题`；无单元显示「暂无单元」
     - 统计行：英语展示 `已学 {studiedCount} · 已掌握 {masteredCount}`；待复习数 P1 接入真实数据后展示；其他学科展示建设中
     - 操作：主按钮「继续学习」→ 当前单元详情 `/subjects/:subjectKey/units/:unitId`（无当前单元时禁用或提示先选单元）；次按钮「进入单元」→ `/subjects/:subjectKey/units`；点击卡片头部 → `/subjects/:subjectKey`
- **数据**：同首页 `fetchStudentUnits` 聚合；英语进度口径与单元列表一致，不重复请求单词接口
- **状态**：loading 骨架、error 重试；无内容学科保留卡片展示「该学科内容持续建设中 / 暂无内容」，不出现死链；9 学科全部平铺展示

#### 6.4.4 学科主页 `/subjects/:subject`

- **顶部**：`PageHeader` 标题=学科名称，返回 `/subjects`
- **数据**：`resolveSubject(params.subject)` 校验；无效渲染 404；`fetchStudentUnits({ subject: config.label })`（或全量后过滤，统一以接口 `subject` 参数为准）
- **页面模块**：
  1. 学科 Hero 卡：学科主题色淡背景 + `SubjectIcon` + 学科名 + 单元数；英语额外展示单词总览（已学/已掌握汇总）
  2. 当前学习单元卡：有 `isCurrent` 或首个单元时展示（第 N 单元 · 标题 · 当前标记），点击进单元详情；无单元显示 `EmptyState`「该学科内容持续建设中」
  3. 学习模块入口（由 `SubjectConfig.modules` 驱动）：
     - `units`：入口「单元学习」→ `/subjects/:subject/units`
     - `wordCards`：入口「单词记忆卡」→ 需要当前单元，无当前单元时提示先选择单元或禁用；点击进入 `/subjects/english/units/${currentUnitId}/cards`
     - `dictation`：入口「听音写词」→ 同上路径 `/dictation`
     - `knowledge` / `practice`：P1 未开放时展示「建设中」置灰，不跳转死链
  4. 全部单元按钮 → `/subjects/:subject/units`
- **状态**：loading 骨架；error 重试；无单元空态；非英语无英语模块入口（严格由 modules 配置控制，不写条件分支）

#### 6.4.5 单元列表 `/subjects/:subject/units`

- **顶部**：`PageHeader` 标题=`{学科名}单元`，返回 `/subjects/:subject`
- **列表卡片**：每单元一张 `SectionCard`：
  - 首行：`{semester}` + `当前` Tag（`isCurrent`）
  - 标题：`第 {unitNo} 单元 · {title}`
  - 英语：进度条 + `共 {vocabularyCount} 词 · 已学 {studiedCount} · 已掌握 {masteredCount}`；非英语：一行说明（`该学科学习内容持续建设中` 或单元内容计数，如无数据不显示假进度）
  - 点击 → `/subjects/:subject/units/:unitId`
- **数据**：`fetchStudentUnits({ subject: config.label })`；无数据 `EmptyState`「{学科名}暂无单元」；loading/error 同上

#### 6.4.6 单元详情 `/subjects/:subject/units/:unitId`

- **校验**：`resolveSubject` 合法；单元属于该学科；不满足展示 404/空态，不发单词请求
- **顶部**：`PageHeader` 标题=`第 {unitNo} 单元`，返回 `/subjects/:subject/units`
- **概览卡**：学科 · 学期 · 单元标题 · 当前标记；英语显示单词数/已学/已掌握；非英语显示单元基础信息与建设中说明
- **模块入口（`SubjectConfig.modules` 驱动）**：
  - 英语有 `wordCards`/`dictation` 时显示按钮：「开始记忆卡」→ `/subjects/english/units/:unitId/cards`；「听音写词」→ `/subjects/english/units/:unitId/dictation`；无单词时按钮禁用并提示暂无单词
  - P1：知识点学习/单元练习入口，未开放时置灰/隐藏
- **英语单词列表（仅英语）**：`fetchStudentUnitVocabularies(unitId)`；每词卡片显示单词、音标、词性、释义、固定搭配、例句、`MasteryTag`；加载骨架、空态「这个单元还没有单词」、错误重试
- **非英语**：不请求单词接口，展示「该学科学习内容持续建设中」占位卡；P1 接入知识点/练习后替换为模块入口
- **底部操作条（`PageLayout.footer`）**：英语展示「开始记忆卡」主按钮 + 「听音写词」次按钮

#### 6.4.7 单词记忆卡 `/subjects/english/units/:unitId/cards`

- **守卫**：仅 `subjectKey === 'english'` 可进入；否则 404；单元无单词时展示空态 + 「返回单元」
- **顶部**：`PageHeader` 标题=「单词记忆卡」，返回单元详情；标题下进度 `{index+1} / {total}`
- **模式切换**：`英 → 中` / `中 → 英` 分段控件；切换后隐藏当前答案重新翻卡
- **卡片区**：
  - 正面（未翻面）：EN_ZH 显示单词 + 音标 + 词性；ZH_EN 显示词性 + 释义；提示「点击卡片查看答案」
  - 背面：EN_ZH 显示单词 + 释义 + 搭配 + 例句；ZH_EN 显示释义 + 单词 + 音标 + 搭配 + 例句
  - 点击卡片或底部「显示答案」均可翻面
- **自评**：翻面后出现 3 个按钮：认识（绿）/ 模糊（橙）/ 不认识（灰）；点击调用 `submitCardStudy(vocabularyId, status)`，loading 中禁用；成功后下一词；无效/失败由请求层提示，不推进
- **完成态**：全部完成后展示「本轮记忆卡完成」+ 本轮词数 + 「再学一遍」（回到第 1 个重新开始）/「返回单元」
- **数据失效**：每次成功 invalidate `['student','unit-vocab',unitId]`、`['student','units']`

#### 6.4.8 听音写词 `/subjects/english/units/:unitId/dictation`

- **守卫**：同记忆卡仅英语；无单词空态
- **顶部**：`PageHeader` 标题=「听音写词」，返回单元详情；进度 `{index+1} / {total}`；进度条
- **题面卡**：提示「听发音，写出对应的单词」；显示词性 + 释义；「播放发音」按钮
  - 发音规则：`audioUrl` 非空优先 `new Audio(audioUrl).play()`，失败回退 `speechSynthesis`；为空直接 `speechSynthesis`（`lang='en-US'`，rate 0.85）；不支持时静默
- **作答**：输入框 `placeholder=请输入单词拼写`，`autoCapitalize=none`、`autoCorrect=off`；回车或按钮提交；无内容/提交中禁用
- **结果**：提交调用 `submitDictation(vocabularyId, answer)`；成功后锁定输入并展示：
  - 正确：绿色提示「拼写正确！当前掌握度：{标签}」
  - 错误：红色提示「拼写错误，正确答案：{correctAnswer}」
  - 底部按钮「下一个」/ 最后一个为「完成」
- **完成态**：全部完成展示「本轮听音写词完成」+ 词数 + 「再练一遍」/「返回单元」
- **数据失效**：同记忆卡

#### 6.4.9 复习 Tab `/review`（P0 壳）

- `PageHeader` 标题「复习」（Tab 页不显示返回）
- P0 展示 `EmptyState`：标题「复习功能建设中」，说明「每日复习、错题本、错题重做将在后续版本上线」；不显示假任务/假数量
- P1 细化：每日复习任务列表（到期单词/错题）、错题本入口、完成进度；接口见 8.3

#### 6.4.10 我的 Tab `/me`

- **结构**：
  1. 用户信息卡：头像占位（无头像显示姓名首字圆形底）+ 姓名 + 角色文案「学生」
  2. P0 基础：账号信息行（登录账号可从 user 或占位；`/auth/me` 可按需刷新姓名/头像）
  3. P1 占位区（`SectionCard`）：学情统计（学科进度/正确率/掌握度分布）、英语单词掌握度、学习记录入口；P0 以「学情统计将在后续版本上线」占位或隐藏，禁止假数据
  4. 退出登录按钮：`Modal.confirm`（antd-mobile Dialog.confirm）确认后清空 auth store + `queryClient.clear()` → 跳 `/login`（`replace: true`）
- **数据**：当前仅 auth store 中用户信息；不阻塞于新增接口

#### 6.4.11 403 / 404 页

- 独立全屏居中展示错误码/文案 + 「返回首页」按钮；已登录时跳 `/`，未登录 404 页跳 `/login`

### 6.5 前端目录结构（重构后）

```text
apps/student-h5/src/
├─ app/
│  ├─ router.tsx            # 路由树：/login、TabLayout、PageLayout 及各页面
│  ├─ providers.tsx         # ConfigProvider + QueryClientProvider + ErrorBoundary
│  ├─ queryClient.ts
│  ├─ request.ts            # setupRequest 注入 token / 401 / Toast
│  └─ guards.tsx            # AuthGuard / SubjectGate / EnglishOnlyGate（或放 components/guards）
├─ components/
│  ├─ ui/                   # PageHeader / PageLayout?（layout 放 layouts）/ PageContainer / SectionCard
│  │                        # SubjectIcon / BottomTabBar / EmptyState / LoadingState / ErrorState / MasteryTag
│  ├─ guards/               # AuthGuard / SubjectGate / EnglishOnlyGate
│  ├─ ErrorBoundary.tsx
│  └─ RouteError.tsx
├─ layouts/
│  ├─ TabLayout.tsx         # 一级页 + BottomTabBar
│  └─ PageLayout.tsx        # 二级页：PageHeader + PageContainer + 可选 footer
├─ pages/
│  ├─ login/index.tsx
│  ├─ home/index.tsx
│  ├─ subjects/index.tsx        # /subjects 学习中心（当前/最近学习 + 学科进度）
│  ├─ subjects/SubjectHome.tsx  # /subjects/:subject
│  ├─ units/UnitList.tsx        # /subjects/:subject/units
│  ├─ units/UnitDetail.tsx      # /subjects/:subject/units/:unitId
│  ├─ units/Cards.tsx           # 仅英语记忆卡
│  ├─ units/Dictation.tsx       # 仅英语听写
│  ├─ review/index.tsx          # P0 壳
│  ├─ me/index.tsx
│  └─ error/{Forbidden,NotFound}.tsx
├─ utils/audio.ts           # 发音播放：audioUrl 优先 + speechSynthesis 兜底
├─ stores/auth.ts           # Zustand，storage 前缀 edu_student_h5_
├─ styles/index.css         # Tailwind v4 @theme + 最小 reset + --adm-* 覆盖
├─ main.tsx
└─ env.d.ts
```

> `SubjectGate` 负责解析 `:subject` 并注入 `SubjectConfig`（通过路由 element 包装或页面内 `resolveSubject`），非法 key 渲染 NotFound；`EnglishOnlyGate` 用于 `cards`/`dictation`，非英语直接渲染 NotFound，避免加载单词接口。

### 6.6 请求缓存与 Query Key 约定

| Query Key | 调用 | 失效时机 |
| --- | --- | --- |
| `['student','units']` | `fetchStudentUnits()` | 登录/切换学生、记忆卡自评成功、听写提交成功 |
| `['student','unit-vocab', unitId]` | `fetchStudentUnitVocabularies(unitId)` | 记忆卡/听写提交成功 |
| `['student','unit-detail', subjectKey, unitId]`（可选聚合） | 复用 units + vocab | 同上 |

- 默认 `staleTime: 30s`；mutations 成功后再 `invalidateQueries`，失败由请求层 Toast 提示并保留当前题目
- 页面切换使用 Query 缓存，避免重复骨架闪烁；loading 只在首次无数据时展示骨架

---

## 7. 阶段计划、依赖与门禁

```mermaid
flowchart LR
    subgraph P0["P0 · 全新框架 + 9 学科入口 + 英语学习"]
        P0A["P0-A 基础设施<br/>路由树 / TabLayout / PageLayout / 通用组件 / subjects.ts"]
        P0B["P0-B 一级页面<br/>首页 / 学科列表 / 学科主页 / 单元列表 / 单元详情 / 我的 / 复习壳"]
        P0C["P0-C 英语专项<br/>记忆卡 / 听音写词（新路由）"]
    end

    subgraph P1["P1 · 全学科通用学习闭环"]
        P1A["P1-A 通用学习与练习<br/>知识点 / 题目 / 判分 / 解析"]
        P1B["P1-B 复习与学情<br/>错题本 / 每日复习 / 学情统计"]
    end

    subgraph P2["P2 · 学科专项与提升"]
        P2A["按学科专项增强<br/>语文/数学/理化等"]
        P2B["知识地图 / 薄弱点 / AI 辅助"]
    end

    P0 --> P1 --> P2
```

### 7.1 P0 范围（不依赖新后端接口）

- `P0-A`：全新路由树、`TabLayout`/`PageLayout`、统一组件库、`subjects.ts` 学科配置、`SubjectIcon`、`BottomTabBar`、加载/空/错误态
- `P0-B`：首页（9 学科入口、当前单元、继续学习）、`/subjects` 学科列表、学科主页、单元列表、单元详情、我的（基础）、复习壳
- `P0-C`：英语单词记忆卡、听音写词迁移到 `/subjects/english/units/:unitId/...` 新路由，保留原有后端接口与业务行为
- 非英语学科无内容时展示「该学科内容持续建设中」/「暂无内容」，不出现英语专属文案与入口；无死链
- **不做旧路由兼容**：旧 `/units` 等直接移除，不写 redirect

### 7.2 P1 范围（需要后端与家长端内容支撑）

- `P1-A`：通用知识点学习、单元练习、答题页、自动判分与解析；前置门禁：后端知识点/题目接口与最小管理端录入能力就绪
- `P1-B`：错题本、错题重做、每日复习任务、学情统计；前置门禁：作答记录/错题/复习计划接口与算法口径（D-03、D-07）确认

### 7.3 P2 范围

- 按使用频率逐个增强学科专项组件：语文古诗文/阅读/写作、英语语法/听说读写、数学计算/解答、理化实验等
- 单元知识地图、薄弱点/错因诊断、AI 讲解与批改（家长把关）

### 7.4 明确不做（本期）

- 不做 9 套独立学科系统
- 不做后端动态学科配置（P0 静态 `subjects.ts`）
- 不做社交、排行榜、打卡游戏化、离线/PWA
- 不改动后端表结构与现有接口字段；不保留旧前端路由与旧页面兼容

---

## 8. 数据与接口策略

### 8.1 现有接口（已实现并已联调，P0 直接复用）

统一前缀 `/api`，请求头 `Authorization: Bearer <token>`，响应 `{ code, data, message }`（`code=0` 成功）。

| 方法 | 完整路径 | 状态 | 入参 | 返回 data |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/login` | 已实现 | `{ username, password }` | `{ token, user: { id, name, avatar, roles } }` |
| POST | `/api/auth/logout` | 已实现（无状态空操作） | 无 | `null` |
| GET | `/api/auth/me` | 已实现 | 无 | `{ id, name, avatar, roles }` |
| GET | `/api/student/units` | 已实现 | `?subject=<中文名>` 可选 | `StudentUnit[]` |
| GET | `/api/student/units/{unitId}/vocabularies` | 已实现 | 无 | `StudentVocabulary[]` |
| POST | `/api/student/vocabularies/{id}/card` | 已实现 | `{ cardStatus: 'KNOWN'\|'FUZZY'\|'UNKNOWN' }` | `LearningState` |
| POST | `/api/student/vocabularies/{id}/dictation` | 已实现 | `{ answer: string }` | `DictationResult` |

**返回对象字段（与 `packages/api/src/study.ts` 一致）**

- `StudentUnit`：`id, subject, textbookVersion, semester, unitNo, title, isCurrent, vocabularyCount, studiedCount, masteredCount`
- `StudentVocabulary`：`id, unitId, word, phonetic, partOfSpeech, meaning, example, collocation, difficulty, audioUrl, mastery, cardStatus, dictationCorrectCount, dictationWrongCount, lastStudyAt`
- `LearningState`：`vocabularyId, mastery, cardStatus, dictationCorrectCount, dictationWrongCount, lastStudyAt`
- `DictationResult`：`correct, correctAnswer, mastery, dictationCorrectCount, dictationWrongCount`

**错误码/状态**

| code | HTTP | 场景 | 前端处理 |
| --- | --- | --- | --- |
| 0 | 200 | 成功 | 正常使用 data |
| 400 | 400 | 参数校验失败 | 请求层 Toast 文案 |
| 401 | 401 | 未登录/过期 | 清本端登录态 + 清 Query 缓存 + 跳登录页（并发去重） |
| 403 | 403 | 角色不符（学生访问管理端接口等） | Toast / 跳 403 |
| 2001 | 200 | 单元不存在 | 空态/提示并返回列表 |
| 2010 | 200 | 单词不存在 | 提示并刷新数据 |
| 1001 | 200 | 登录失败（统一「账号或密码错误」） | Toast |

- 统一请求函数在 `packages/api/src/study.ts`：`fetchStudentUnits`、`fetchStudentUnitVocabularies`、`submitCardStudy`、`submitDictation`；登录相关在 `auth.ts`
- 掌握度映射：当前 `MASTERY_LABELS = {0:'未学',1:'认识',2:'会拼',3:'会用'}` 作为英语默认；重构后统一读取 `SubjectConfig.masteryLabels`

### 8.2 P1 规划接口（未实现，另行评审）

| 能力 | 规划接口组 | 说明 |
| --- | --- | --- |
| 首页汇总 | `GET /api/student/home-summary` | 今日待学、待复习数、完成进度、当前单元 |
| 知识点 | `GET /api/student/knowledge-points`、`POST /api/student/knowledge-points/{id}/progress` | 列表、详情、标记已学/未掌握 |
| 练习 | `POST /api/student/practice`、`POST /api/student/practice/{id}/submit` | 组卷、提交答案、判分与解析 |
| 错题本 | `GET /api/student/wrong-questions`、`GET/POST /api/student/wrong-questions/{id}` | 筛选、详情、重做、错因笔记 |
| 每日复习 | `GET /api/student/review-tasks`、`POST /api/student/review-tasks/{id}/complete` | 今日任务、完成/跳过 |
| 学情 | `GET /api/student/learning-stats` | 各学科进度、正确率、掌握度分布、待复习数 |

### 8.3 P0 数据聚合规则（不新增后端接口）

- 首页/学习 Tab 的学科数量与状态：`fetchStudentUnits()` 全量返回后按 `subject` 分组统计；或调用 `fetchStudentUnits({ subject })` 单独获取当前学科
- 当前学习单元：`units.find(u => u.isCurrent) ?? units[0]`；无单元为 `undefined`
- 英语进度仅对 `subject === '英语'` 展示：`studiedCount / vocabularyCount` 百分比取整；`masteredCount` 为掌握度 ≥2 的数量（由后端返回）
- 学科路由 key → 接口参数映射经 `findSubjectByKey(key).label`，不在页面硬编码中文串

---

## 9. 当前实现状态与差距（重构基线）

> 当前 `student-h5` 已有第一版可运行页面（旧路由 `/`、`/units`、`/units/:unitId`、`/units/:unitId/cards`、`/units/:unitId/dictation`）；本 PRD 是**全新重构目标**，实施时整体替换，不保留旧路由与兼容层。

| 能力 | 当前代码现状 | 目标状态 |
| --- | --- | --- |
| 登录 / JWT / 401 / 越权 403 | 已实现（登录页、AuthGuard、请求层、后端 403） | 保留，登录页按本规格重做样式 |
| 首页 9 学科入口 | 已实现（`SUBJECT_OPTIONS` 字符串常量，首页 3×3 文字卡片 + 单元数/暂无单元） | 重做首页 9 学科醒目入口（图标 + 标题 + 状态，3×3 网格），用 `subjects.ts` 配置 + 图标/主题色 |
| 学习中心 `/subjects` | 未实现（当前为简单学科列表，与首页重复） | 改为学习中心：当前/最近学习卡 + 9 学科进度卡（进度条、当前单元、已学/待复习数）+ 快捷继续学习/进入单元 |
| 底部 4 Tab / BottomTabBar | 未实现（当前为顶部 Header） | 新增 `TabLayout` + `BottomTabBar`，只有一级页显示 |
| `/subjects` 路由体系 | 未实现（当前首页卡片跳 `/units?subject=...`） | 全量切换至 `/subjects`、`/subjects/:subject`、`/subjects/:subject/units/...` |
| 学科主页 | 未实现 | 新增 `/subjects/:subject`，按学科配置展示 Hero、当前单元、模块入口 |
| 单元列表 / 单元详情 | 已实现（`/units`、`/units/:unitId`，英语词表 + 非英语占位） | 迁移到新路由并接入通用布局；英语内容保留；非英语保留建设中占位 |
| 单词记忆卡 | 已实现（旧路由 `/units/:unitId/cards`，英→中/中→英、自评） | 迁移到 `/subjects/english/units/:unitId/cards`，接入统一学习壳与新组件 |
| 听音写词 | 已实现（旧路由 `/units/:unitId/dictation`，audioUrl 优先 + TTS） | 迁移到 `/subjects/english/units/:unitId/dictation` |
| 我的页 | 未实现 | 新增 `/me`：用户信息 + 退出 + P1 学情占位 |
| 复习页 | 未实现 | 新增 `/review` P0 空态壳 |
| 通用组件规范 | 仅有基础页面级样式，无统一 `PageHeader/EmptyState/ErrorState/SubjectIcon/BottomTabBar` | 建立 `components/ui` 统一组件与 Token |
| 通用知识点 / 练习 / 错题 / 每日复习 / 学情 | 未实现 | P1 实现（依赖后端接口与内容模型） |
| 后端接口 | 登录/单元/单词/学习记录接口已实现并联调；学情/知识点/练习等未实现 | 保持现有 P0 接口；P1 增量开发 |

---

## 10. 验收标准（含实现状态）

| 编号 | 验收口径 | 当前状态 | 目标阶段 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-H5-01 | 首页展示 9 个学科醒目入口（图标 + 标题 + 状态，3×3 平铺），点击可快速进入学科主页；不展示当前/最近学习及详细学科进度 | 部分具备：9 学科文字卡片已有，图标/标题与视觉醒目不达标 | P0 | 截图 + DOM 检查 9 个学科 |
| AC-H5-02 | 学习中心 `/subjects` 展示当前/最近学习卡 + 9 学科学习进度（进度条、当前单元、已学/待复习数）与快捷「继续学习 / 进入单元」；空内容学科展示明确空态；非法 key 404 | 未实现 | P0 | 逐学科检查 + 快捷操作验证 |
| AC-H5-03 | 一级页面显示 BottomTabBar（4 Tab），二级/学习/答题页隐藏；设计 Token、页面壳、组件统一 | 未实现（当前无 TabBar/组件库） | P0 | 逐页检查 TabBar 显隐与组件样式 |
| AC-H5-03a | 我的页 `/me` 展示用户信息与退出登录，退出后回登录页且清空缓存 | 未实现 | P0 | 点击退出验证 |
| AC-H5-04 | 英语单词记忆卡、听写、单词进度只在英语出现；其他学科无英语专属文案与入口 | 部分具备：详情/入口有条件区分，但路由层未拦截且旧路由保留 | P0 | 非英语逐页检查 + 路由访问 |
| AC-H5-05 | 全新路由可用：`/subjects`、`/subjects/:subject/units`、`/subjects/:subject/units/:unitId`、`/subjects/english/units/:unitId/cards|dictation`；非英语访问英语专项返回 404；无旧路由兼容逻辑 | 未实现（当前旧 `/units` 结构） | P0 | 路由访问矩阵 |
| AC-H5-06 | P0 不依赖新后端接口，基于现有接口跑通首页、`/subjects`、学科主页、单元页、英语专项 | 后端接口已具备；新页面未实现 | P0 | 前后端联调 |
| AC-H5-07 | 无内容/加载中/请求失败三种状态均有对应展示，不出现白屏或死链 | 部分具备：加载/空态有雏形，缺统一 ErrorState 与重试 | P0 | 断网/空数据/慢网演示 |
| AC-H5-08 | iPhone 8 / 12 / 16 下无横向溢出，SafeArea、底部安全区、TabBar 安全区正常 | 现有页面已做 SafeArea；新 TabBar 待验证 | P0 | 真机/模拟器截图与检查 |
| AC-H5-09 | P1 知识点/练习/错题/复习/学情上线前，后端接口与最小录入链路就绪，可验证闭环 | 未开始 | P1 | 联调用例 |
| AC-H5-10 | `pnpm typecheck`、`pnpm lint`、`pnpm build` 通过 | 当前通过（改造后需保持） | P0 | 命令输出 |
| AC-H5-11 | 旧 `/units` 等路由彻底移除，不保留 redirect/compat 代码 | 未完成（待重构替换） | P0 | 路由表 grep 检查 |

---

## 11. 后续细化与待确认

后续按功能项逐项细化页面交互、字段规则、接口与验收：

1. 首页：9 学科醒目入口视觉与今日概览 P1 字段
2. 学习中心：当前/最近学习记录、各学科进度口径、待复习数与快捷操作
2. 学科主页：学科模板配置细化（各学科 modules 与 P1 入口）
3. 单元详情/知识点学习页（P1）
4. 通用练习与答题页（P1）
5. 错题本与错题重做（P1）
6. 每日复习任务（P1）
7. 我的：学情统计与历史记录（P1）

待确认项：

- 英语之后第二个优先增强的学科（结合孩子当前学习进度与内容录入成本）
- 通用练习首期自动判分题型（建议先选择 / 判断 / 填空；解答、作文后置或自评）
- 学科图标具体视觉方案（P0 使用本地 SVG 图标集，不新增依赖）
- 学情指标口径与 P1 接口字段（依赖平台 PRD D-03 / D-07 决策）
