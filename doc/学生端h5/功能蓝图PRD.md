# 学生端 H5 功能蓝图 PRD

> 文档位置：`doc/学生端h5/功能蓝图PRD.md`
> 所属应用：`apps/student-h5`（手机 / iPad 主入口）
> 关联文档：`doc/学生端h5/首页PRD.md`（首页详细规格）、`doc/教育平台PRD.md`、`doc/架构设计文档.md`
> 策略：全新 H5 页面体系，不保留旧 `/units` 路由与旧页面兼容

---

## 1. 定位与原则

- 学生第一学习入口；`student-pc` 为 PC 补充
- 核心主线：选学科 → 单元学习 → 练习 / 复习
- 不做：商业化、社交、排行榜、教师端、多租户、离线/PWA、旧路由兼容

| 原则 | 说明 |
| --- | --- |
| 统一视觉 | 统一页面框架、状态与骨架；整体风格保持一致（具体视觉样式由设计/实现决定） |
| 图标规范 | 使用统一图标体系（`SubjectIcon` / `CartoonIcon`），不使用 emoji 图标 |
| 学科覆盖 | 9 学科平铺、不分类；首页选学科，学习 Tab 看进度与继续学习 |
| 通用内核 + 学科模板 | 通用页面/流程复用；学科差异由 `SubjectConfig` 控制 |
| 英语隔离 | 单词记忆卡、听写、单词导入/进度只归属英语 |
| 内容就绪优先 | 无内容显示「建设中 / 暂无内容」，无死链、无假数据 |

---

## 2. 信息架构与路由

### 2.1 底部 4 Tab

| Tab | 路由 | 职责 | 阶段 |
| --- | --- | --- | --- |
| 首页 | `/` | 问候、今日概览（无数据显示「无」）、9 学科入口；详见 `doc/学生端h5/首页PRD.md` | P0 |
| 学习 | `/subjects` | 学习中心：当前 / 最近学习 + 学科进度 + 快捷继续学习 | P0 |
| 复习 | `/review` | 每日复习、错题本（P0 空态壳） | P0 / P1 |
| 我的 | `/me` | 用户信息、退出登录；学情 P1 | P0 |

- `TabLayout` 仅包裹 `/`、`/subjects`、`/review`、`/me`；其余页面在 `PageLayout` 中，不显示 BottomTabBar
- 底部栏固定于页面底部，并适配底部安全区

### 2.2 页面结构

```mermaid
flowchart LR
    Tabs["TabLayout"] --> Home["/ 首页"]
    Tabs --> Learn["/subjects 学习中心"]
    Tabs --> Review["/review 复习"]
    Tabs --> Me["/me 我的"]
    Home --> SubjectHome["/subjects/:subject 学科主页"]
    Learn --> SubjectHome
    SubjectHome --> UnitList["/subjects/:subject/units"]
    UnitList --> UnitDetail["/subjects/:subject/units/:unitId"]
    UnitDetail --> Cards["/subjects/english/units/:unitId/cards"]
    UnitDetail --> Dictation["/subjects/english/units/:unitId/dictation"]
```

### 2.3 路由清单

| 路由 | 页面 | 布局 | 阶段 | 说明 |
| --- | --- | --- | --- | --- |
| `/login` | 登录 | 独立全屏 | P0 | 已登录访问跳 `/` |
| `/` | 首页 | `TabLayout` | P0 | 详见首页 PRD |
| `/subjects` | 学习中心 | `TabLayout` | P0 | 需登录 |
| `/review` | 复习 | `TabLayout` | P0 壳 | P0 空态占位 |
| `/me` | 我的 | `TabLayout` | P0 | 用户信息 + 退出 |
| `/subjects/:subject` | 学科主页 | `PageLayout` | P0 | 非法 key 404 |
| `/subjects/:subject/units` | 单元列表 | `PageLayout` | P0 | 非法 subject 404 |
| `/subjects/:subject/units/:unitId` | 单元详情 | `PageLayout` | P0 | 不存在/不属于学科 → 404/空态 |
| `/subjects/english/units/:unitId/cards` | 单词记忆卡 | `PageLayout` | P0 | 仅英语；其他学科 404 |
| `/subjects/english/units/:unitId/dictation` | 听音写词 | `PageLayout` | P0 | 仅英语；其他学科 404 |
| `/subjects/:subject/units/:unitId/knowledge` | 知识点学习 | `PageLayout` | P1 | 待接口就绪 |
| `/subjects/:subject/units/:unitId/practice` | 单元练习 | `PageLayout` | P1 | 待接口就绪 |
| `/practice/:sessionId` | 答题页 | 独立答题壳 | P1 | 待接口就绪 |
| `/wrong-questions`、`/wrong-questions/:id` | 错题本 | `PageLayout` | P1 | 待接口就绪 |
| `/403` | 无权限页 | 独立全屏 | P0 | — |
| `*` | 404 页 | 独立全屏 | P0 | — |

> 不设置旧 `/units` 等路由 redirect；单元唯一入口为 `/subjects/:subject/units`。

### 2.4 导航与布局

- 一级 Tab 页自行渲染标题区，不显示返回按钮
- 二级页统一使用 `PageLayout`：顶部返回栏 + 内容容器 + 可选底部固定操作条
- 返回固定回逻辑上级：学科主页 → `/subjects`；单元列表 → 学科主页；单元详情 → 单元列表；记忆卡/听写 → 单元详情
- iPad 内容居中限宽；保留 SafeArea、`100dvh`、输入框字号不低于 16px

### 2.5 组件与配置

- 通用组件位于 `apps/student-h5/src/components/ui/`，按职责覆盖：页面头部/布局、卡片、学科图标、通用图标、底部 TabBar、空态/加载/错误态、掌握度标签
- 学科配置来自 `packages/common/src/subjects.ts` 的 `SUBJECTS`，需求相关字段包括：
  - `key`（路由标识）、`label`（中文名 / 接口 `subject` 参数）、`order`（排序）
  - `modules`（学科主页模块入口：`units` / `wordCards` / `dictation` / `knowledge` / `practice`）
  - `masteryLabels`（掌握度 0~3 展示文案）、`emptyHint`（无内容提示文案）
  - 视觉类字段（主题色、图标、卡片底色等）由实现维护，不在 PRD 约束
- 仅英语配置 `modules: ['units', 'wordCards', 'dictation']`；其他学科 `['units']`
- 学科是否有内容由接口返回值实时决定，不写死在配置中

---

## 3. 学习方式与学科差异

### 3.1 三层结构

- **统一学习内核**：页面壳、导航、学科主页、单元、学习记录、错题、复习、学情
- **学科学习模板**：图标/颜色、模块入口、内容形态、题型、掌握度名称由学科配置控制
- **学科专项组件**：英语单词记忆卡 / 听写，后续按需扩展语文背诵、数学解答、理化实验等

### 3.2 各学科学习形态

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

### 3.3 掌握度口径

| 统一取值 | 通用学科 | 英语单词 |
| --- | --- | --- |
| 0 | 未学 | 未学 |
| 1 | 理解 | 认识 |
| 2 | 会做 | 会拼 |
| 3 | 熟练 | 会用 |

- 复习间隔统一 1 / 2 / 4 / 7 / 15 天
- 英语单词复用 `vocabulary_learning.mastery`；其他学科读取 `SubjectConfig.masteryLabels`

### 3.4 英语模块隔离

- 单词记忆卡、听写、单词导入/掌握度只归属英语学科
- 通用页面不出现「单词数 / 先记单词再听写」等英语文案
- 非英语访问 `cards` / `dictation` 路由直接 404（`EnglishOnlyGate`）
- `study_unit` 全学科共用；`vocabulary` / `vocabulary_learning` 仅英语专项

---

## 4. 页面规格

### 4.1 通用规则

- 需要登录的页面经 `AuthGuard`；401 由请求层清登录态 + 清 Query 缓存 + 跳 `/login`
- 远程数据页面统一覆盖 loading（骨架）、error（`ErrorState` + 重试）、empty（`EmptyState`）
- 路由非法学科/单元：`SubjectGate`、`EnglishOnlyGate` 或页面校验后渲染 404 / 空态
- 页面切换通过 Query 缓存避免重复骨架；mutation 成功后失效相关 Query
- 可交互元素提供按压反馈且不改变布局；触控目标 ≥ 44px；尊重 `prefers-reduced-motion`

### 4.2 登录 `/login`

- 提供品牌标识、标题「学生学习平台」、副标题与账号/密码登录表单（具体视觉样式不做约束）
- 账号 / 密码校验非空；`login()` 成功写入 token/user，经 `isSafeInternalPath` 校验回跳 redirect 或 `/`
- 失败由请求层统一 Toast；提交中按钮 loading 防重复点击

### 4.3 首页 `/`

独立规格见 `doc/学生端h5/首页PRD.md`，本节不重复。

### 4.4 学习中心 `/subjects`

- 顶部：标题「学习」+ 副标题；有内容时显示「{X} 门学科在学」
- **当前 / 最近学习卡**（有单元时）：
  - 当前单元取 `isCurrent` 优先，否则首个单元
  - 显示当前学科、学期、第 N 单元 · 标题与学习状态；英语展示学习进度（共 N 词 / 已学 / 已掌握）
  - 「继续学习」→ 单元详情；「进入单元」→ 学科单元列表
- **9 学科进度卡**（固定顺序、单列、不做分类）：
  - 展示学科名、学习状态（在学/暂无内容）、当前单元摘要（`当前单元：...` 或 `emptyHint`），点击学科区域进入学科主页
  - 英语展示学习进度（共 N 词 / 已学 / 已掌握）；其他学科显示建设中说明，不显示假进度
  - 「继续学习」→ 当前单元详情（无当前单元时禁用）；「进入单元」→ 学科单元列表
- 无任何单元时展示提示文案「还没有学习内容，等家长添加后，这里会出现各学科的学习进度。」
- 数据来自 `fetchStudentUnits()`；待复习数 P1 接入

### 4.5 学科主页 `/subjects/:subject`

- 顶部 `PageHeader` 返回 `/subjects`
- 学科概览卡：展示学科名、单元数；英语有单词时展示单词总进度（已学 / 已掌握）
- 当前学习单元卡（有单元时展示，点击进详情）；无单元展示 `EmptyState`
- 学习模块入口（按 `subject.modules` 渲染，图标 + 标题 + 说明 + 箭头）：
  - `units` → 单元列表
  - `wordCards` → 当前单元记忆卡（无当前单元提示先选单元）
  - `dictation` → 当前单元听音写词（无当前单元提示先选单元）
- 英语有当前单元时底部展示「进入当前单元」按钮

### 4.6 单元列表 `/subjects/:subject/units`

- `PageHeader` 标题 `{学科名}单元`，返回学科主页
- 每单元卡片：学期 + 当前标记、`第 N 单元 · 标题`
- 英语：展示学习进度（共 N 词 / 已学 / 已掌握）；非英语：展示 `emptyHint`
- 点击卡片 → 单元详情；无数据展示 `EmptyState`

### 4.7 单元详情 `/subjects/:subject/units/:unitId`

- 校验学科合法且单元属于该学科，否则 404/空态；非英语不请求单词接口
- 概览卡：学科 · 学期 · 单元标题 · 当前标记；英语显示词数/已学/已掌握，非英语显示建设中
- 英语有单词时：底部固定操作「开始记忆卡」「听音写词」，并展示单词列表（单词、音标、词性、释义、搭配、例句与掌握度标签）
- 无单词展示空态「这个单元还没有单词」，等家长添加单词后再来看看吧

### 4.8 单词记忆卡 `/subjects/english/units/:unitId/cards`

- 仅英语可访问；无单词展示空态 + 返回单元
- 顶部进度 `{index+1} / {total}`；模式切换「英 → 中 / 中 → 英」，切换后重新翻卡
- 未翻面显示提示，点击卡片或「显示答案」翻面
- 翻面后自评：认识 / 模糊 / 不认识；调用 `submitCardStudy`，loading 中禁用，失败不推进
- 完成态：本轮词数 + 再学一遍 / 返回单元
- 成功后失效 `['student','unit-vocab', unitId]`、`['student','units']`

### 4.9 听音写词 `/subjects/english/units/:unitId/dictation`

- 仅英语可访问；无单词空态
- 显示词性与释义提示，提供「播放发音」操作；优先播放 `audioUrl`，未配置或失败时用浏览器朗读兜底
- 输入拼写，回车或提交；无内容/提交中禁用
- 结果：正确显示当前掌握度，错误显示正确答案；下一个 / 完成
- 完成态：本轮词数 + 再练一遍 / 返回单元
- 成功后失效同记忆卡

### 4.10 复习 `/review`（P0 壳）

- 一级页自行渲染标题「复习」+「每日复习与错题巩固」
- P0 展示 `EmptyState`「复习功能建设中」；不显示假任务/数量
- P1 接入每日复习任务、错题本、错题重做

### 4.11 我的 `/me`

- 用户信息卡：头像（缺失时显示姓名首字占位）+ 姓名 + 角色「学生」
- 「账号信息」：姓名 / 角色 / 用户编号（`user.id` 存在时）
- 「学习与学情」：P0 显示「学情统计、英语单词掌握度与学习记录将在后续版本上线。」
- 退出登录：`Dialog.confirm` 确认 → 清 auth store + `queryClient.clear()` → `/login`

### 4.12 403 / 404 / 路由错误

- 独立全屏错误页：错误码/标题 + 说明文案 + 返回首页按钮（具体视觉样式不做约束）
- `RouteError` 兜底路由级异常

---

## 5. 数据与接口

### 5.1 现有接口（P0 复用）

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| POST | `/api/auth/login` | 登录，返回 `{ token, user }` |
| POST | `/api/auth/logout` | 退出（无状态空操作） |
| GET | `/api/auth/me` | 当前用户信息 |
| GET | `/api/student/units` | 单元列表，可选 `?subject=中文名` |
| GET | `/api/student/units/{unitId}/vocabularies` | 单元单词及学习状态 |
| POST | `/api/student/vocabularies/{id}/card` | 记忆卡自评 `{ cardStatus }` |
| POST | `/api/student/vocabularies/{id}/dictation` | 听写提交 `{ answer }` |

- 请求层统一处理响应解包、错误提示、401 清理登录态、403 无权限
- 领域接口与类型见 `packages/api/src/study.ts`

### 5.2 Query Key 约定

| Query Key | 调用 | 使用 / 失效 |
| --- | --- | --- |
| `['student','units']` | `fetchStudentUnits()` | 首页 / 学习中心；记忆卡、听写提交成功后失效（前缀覆盖以下细分 key） |
| `['student','units', subjectLabel]` | `fetchStudentUnits({ subject })` | 学科主页 / 单元列表 / 单元详情 |
| `['student','units','英语']` | `fetchStudentUnits({ subject: '英语' })` | 记忆卡 / 写词页校验单元 |
| `['student','unit-vocab', unitId]` | `fetchStudentUnitVocabularies(unitId)` | 单元详情 / 记忆卡 / 写词；提交成功后失效 |

- 默认 `staleTime: 30s`；首次无数据展示骨架，已有缓存切换页面不闪骨架

### 5.3 数据聚合

- 首页 / 学习中心复用 `fetchStudentUnits()` 全量数据；按 `unit.subject === subject.label` 分组
- 当前单元：`units.find(u => u.isCurrent) ?? units[0]`（仅学习中心 / 学科主页 / 单元页使用）
- 英语进度：`studiedCount / vocabularyCount` 百分比取整；掌握度 ≥2 计入 `masteredCount`（后端返回）
- 学科路由 key 与接口 `subject` 中文名通过 `resolveSubject` / `findSubjectByLabel` 双向映射
- 未知学科数据忽略，不新增卡片

### 5.4 P1 规划接口

- 首页汇总：`GET /api/student/home-summary`（今日待学、待复习数、今日完成进度）
- 知识点：`/api/student/knowledge-points`、`/api/student/knowledge-points/{id}/progress`
- 练习：`/api/student/practice`、`/api/student/practice/{id}/submit`
- 错题：`/api/student/wrong-questions`、`/api/student/wrong-questions/{id}`
- 每日复习：`/api/student/review-tasks`、`/api/student/review-tasks/{id}/complete`
- 学情：`/api/student/learning-stats`

---

## 6. 阶段与当前状态

| 阶段 | 范围 | 状态 |
| --- | --- | --- |
| P0 | 新路由、页面布局与通用组件、首页（含今日概览占位「无」）、学习中心、学科主页、单元页、英语记忆卡/听写、我的、复习壳、错误页 | 已实现 |
| P1 | 通用知识点、题库练习、错题本、每日复习、学情统计、首页今日概览真实数据接入（`/student/home-summary` 待学/待复习/今日进度） | 未开始，依赖后端接口与内容录入 |
| P2 | 学科专项能力、知识地图、薄弱点诊断、AI 辅助 | 后续按需 |

**待确认**

- 英语之后第二个优先增强的学科
- 通用练习首期自动判分题型（建议先选择 / 判断 / 填空）
- 学情指标口径与 P1 接口字段（依赖平台 PRD D-03 / D-07）

---

## 7. 相关代码

- 路由：`apps/student-h5/src/app/router.tsx`
- 布局：`apps/student-h5/src/layouts/TabLayout.tsx`、`PageLayout.tsx`
- 页面：`apps/student-h5/src/pages/{login,home,subjects,units,review,me,error}/`
- 通用组件：`apps/student-h5/src/components/ui/`
- 守卫：`apps/student-h5/src/components/guards/{AuthGuard,SubjectGate,EnglishOnlyGate}.tsx`
- 工具：`apps/student-h5/src/utils/{audio,units,greeting,home,subjectCard}.ts`
- 默认学生头像：`apps/student-h5/src/components/ui/StudentAvatar.tsx`、`src/assets/images/WechatIMG108.jpg`
- 学科配置：`packages/common/src/subjects.ts`
- 接口：`packages/api/src/study.ts`
