# FULLSTACK-MAP-ANALYSIS.md

> 基于 `AIvibecoding` 仓库（`client/src/` 与 `scripts/check-content.ts` 实测读取）形成的知识体系深度分析报告。所有数字、ID、阶段、模板与规则均以仓库当前实际代码为准（2026-12-21 精简治理后口径）。

## 1. 当前知识体系结构

仓库并非普通教程列表，而是面向独立开发者与 AI 辅助全栈实践者的**多维知识治理系统**。经过 `scripts/check-content.ts` 校验，当前全站锁定口径为：

- **全站条目 `ALL_ITEMS`：431 条**（由早期 628 条精简收敛而来，`PRUNED_ITEMS` 登记 197 条已删/合并去向，标题黑名单拦截已淘汰工具）。
- **按条目类型（`kind`）分布**：
  - `knowledge`（核心知识）：277 条
  - `tool`（工具选型与用法）：52 条
  - `trouble`（排错手册）：37 条
  - `concept`（概念百科）：29 条
  - `template`（模板与清单）：23 条
  - `scenario`（场景方案）：13 条
- **12 个知识域（`DOMAINS`，`d1`–`d12`）**：
  - `d1` AI 编程认知与范式（必备）
  - `d2` 计算机与编程必备基础（必备）
  - `d3` AI 编程工具全景（必备）
  - `d4` 提示、上下文与规格工程（必备）
  - `d5` 前端与产品界面（常用）
  - `d6` 后端、API 与数据库（常用）
  - `d7` AI 应用开发（常用）
  - `d8` 工程化、质量与安全（常用）
  - `d9` 部署、运维与成本（常用）
  - `d10` 产品、商业与一人公司（必备）
  - `d11` 产品形态与多端（选修）
  - `d12` 资源、案例与排错百科（必备）
- **治理与时效机制（`governance.ts`）**：四层时效台账（常青 / 演进 / 易变 / 产品样本），并通过 `CANONICAL_TOPICS` 统一双口径主条目：
  - Git：`d2-k8`
  - MCP：`d7-k6`
  - SEO：`d10-k6`
  - 上下文工程：`d4-k4`
  - RAG：`d7-k4`
  - AGENTS.md：`u26-k-agents-md`
  - Skills：`u26-k-agent-skills`
  - Spec：`u26-k-spec-driven`

## 2. Stage 0–9 完整知识范围

十阶段全栈技术学习主线（`client/src/guide.ts`，`GUIDE_STAGES`）：

| 阶段 | 标题 | 前置依赖 | 阶段验收产出 |
| :--- | :--- | :--- | :--- |
| Stage 0 | 计算机与编程地基 | 会用电脑与浏览器即可 | 能跑项目、能提交回滚、能看懂报错的开发环境 + 最小项目 |
| Stage 1 | 网页基础 HTML / CSS / JS / HTTP | Stage 0 | 响应式静态页面，能解释一次 HTTP 请求链路 |
| Stage 2 | 前端工程化 React + TypeScript | Stage 1 | 多页面前端应用，状态设计完整、真机可用 |
| Stage 3 | 后端契约、数据一致性与失败设计（Python + FastAPI） | Stage 0–2 | 带契约、权限、幂等与失败设计的 API，沙箱支付与越权实测通过 |
| Stage 4 | 数据库与向量检索 | Stage 3 | 带迁移与备份的数据库 + pgvector 向量检索实测 |
| Stage 5 | 文档与数据处理 | Stage 3–4 | 文档解析 → 切块 → 入库 → 引用的可评测管线 |
| Stage 6 | 服务部署 Linux / Docker / Nginx / HTTPS | Stage 3 | 可公开访问、能回滚、有告警的线上版本 |
| Stage 7 | 工程化 Git / 测试 / CI/CD / 可观测 | Stage 0 Git + 可运行项目 | 提交前自动检查、合并有门禁、线上问题可定位 |
| Stage 8 | AI 产品工程 LLM / RAG / Agent / 评测 | Stage 3–5 + Stage 7 | 带评测集、限额降级与成本账的 AI 功能 |
| Stage 9 | 运营、成本与可靠性 | Stage 6–8 | 监控告警、恢复演练、回滚路径、成本账与故障手册齐全的线上产品 |

## 3. 产品生产 19 步完整流程

来自 `client/src/product-flow-data.ts`（`PRODUCT_PHASES` 5 阶段 × `PRODUCT_STEPS` 19 步 × 76 项打卡与 `pf-gate-*` 关口）：

1. **一、发现与验证（`discover`）**：1 灵感与需求发现 (`idea`) → 2 用户访谈与验证 (`interview`) → 3 竞品与定位 (`competitor`) → 4 价值主张与定价 (`pricing`)
2. **二、设计与定义（`define`）**：5 PRD / Spec 规格 (`prd`) → 6 信息架构与 UX/UI (`ux`) → 7 技术选型与架构 (`tech`) → 8 数据模型与 API (`data-api`)
3. **三、构建与交付（`build`）**：9 原型与 MVP (`mvp`) → 10 开发任务拆分与 Agent 协作 (`build`) → 11 测试与验收 (`test`) → 12 部署与上线 (`launch`)
4. **四、收费与增长（`grow`）**：13 支付与收款 (`payment`) → 14 SEO、获客与内容 (`growth`) → 15 数据分析与漏斗 (`analytics`)
5. **五、运营与演进（`operate`）**：16 迭代路线与版本管理 (`iterate`) → 17 客服、退款与口碑 (`support`) → 18 财务、法务与合规 (`finance-legal`) → 19 规模化、接单与关停决策 (`scale-exit`)

## 4. 出海经营十系统

来自 `client/src/biz-ops-data.ts`（`BIZ_SYSTEMS`）及 `biz-templates-data.ts`（32 个精简经营模板）：

1. `research` 市场研究（关联步 1–3）
2. `product` 产品研发（关联步 5–12）
3. `ai` AI 生产力（关联步 10, 16）
4. `brand` 品牌与网站（关联步 6, 12, 14）
5. `acquisition` 海外获客（关联步 14, 15）
6. `sales` 销售转化（关联步 4, 14）
7. `payment` 支付与交付（关联步 13, 17）
8. `support` 客户服务（关联步 17）
9. `automation` 自动化运营（关联步 15, 16）
10. `finance` 财务与合规（关联步 18, 19）

并由 `social-data.ts`（8 个主题、32 条 `soc-*` 条目）提供底层商业与社会通识支撑：单位经济、消费者心理、沟通谈判、法律制度、财务常识、组织外包、平台规则、个人经营系统。

## 5. AI 方法论与工具生态贯穿关系

- **四层范式演进（`d1-k2`）**：Vibe → Spec → Agentic → Harness，贯穿产品定义、研发、审查与评测全链路。
- **四件套落地（`u26-k-four-piece`）**：`AGENTS.md`（`u26-k-agents-md`）+ Agent Skills（`u26-k-agent-skills`）+ Spec-Driven（`u26-k-spec-driven`）+ MCP 2026（`d7-k6` / `u26-k-mcp2026`）。
- **Harness 驾驭层（`gh-k-harness-map`）**：涵盖技能编写、供应链安全、Spec 三选一、并行 Agent 审查、golden tasks 评测（`gh-k-golden-tasks`）、浏览器验证闭环（`gh-k-browser-verify`）、模型路由与 Token 经济。
- **工具生态约束**：主线涵盖编辑器/CLI Agent（`tool-6`, `tool-7`, `tool-10`, `tool-11`, `tool-13`, `u26-tool-antigravity` 等）、设计组件（`tool-17`, `tool-19`）、BaaS/云与部署（`tool-20`, `tool-21`, `tool-23`, `tool-24`, `tool-43`）、支付（`tool-26`, `tool-27`, `tool-28`）、评测与可观测（`gh-tool-promptfoo`, `gh-tool-langfuse`, `tool-39`, `ops-tool-uptime-kuma`），**严格排除** `scripts/check-content.ts` 标题黑名单中已淘汰工具。

## 6. 知识条目之间的依赖关系

- **纵向工程依赖**：`Stage 0 (环境/Git)` → `Stage 1 (HTML/CSS/JS/HTTP)` → `Stage 2 (React/TS)` + `Stage 3 (API/权限/幂等)` → `Stage 4 (DB/pgvector)` → `Stage 5 (文档解析/切块)` → `Stage 8 (RAG/Agent/评测)`；横向贯穿 `Stage 6 (部署/Nginx/HTTPS)`、`Stage 7 (测试/CI/CD/审查)`、`Stage 9 (监控/备份/成本/Runbook)`。
- **产品与技术耦合**：产品规划（Step 5 PRD、Step 8 数据与 API）决定技术架构与测试契约；商业化（Step 4 定价、Step 13 支付回调、Step 18 合规）反向约束数据库字段、幂等锁与 AI 成本熔断设计。

## 7. 现有知识与完整产品开发流程的映射

将 19 步产品生产流程整合收敛为全景图 **12 个生命周期阶段**：
1. 产品发现与需求验证（Step 1–3 / `research`）
2. 产品规划与定义（Step 4–5 / `sales`）
3. 产品设计（Step 6 / `brand`）
4. 技术架构设计（Step 7–8 / `product`）
5. 全栈开发（Step 9–10 / `product` + `ai`）
6. 测试与质量保证（Step 11 / Harness 评测）
7. 构建与部署（Step 12 / Stage 6–7）
8. 产品上线（Step 12 上线检查与验收 / `brand`）
9. 收费与商业化（Step 13 / `payment`）
10. 用户增长（Step 14–15 / `acquisition` + `sales`）
11. 产品运营（Step 16–18 / `support` + `automation` + `finance`）
12. 持续迭代与规模化（Step 16, 19 / `finance` + `soc-personal-*`）

## 8. 知识覆盖缺口

通过对照完整 SaaS 产品工程闭环与仓库现有 431 条条目，识别以下真实缺口（在全景图中显式标记为 `待补充` 或 `可选扩展`）：
1. **高可用多节点编排与灰度流量治理**：K8s、Service Mesh、蓝绿/金丝雀自动化流量切分在 Stage 9 明确降为选修，暂无独立深潜排错卡。
2. **完整 ERP/财务自动化与跨境税务申报实操**：现有 `soc-law-tax-boundary`、`q-k-refund-reconciliation` 聚焦认知与最小对账，缺乏多币种税务申报实操案例。
3. **团长订单助手真实端到端服务端代码仓库**：仓库中「团长订单助手」为虚构演练蓝图（`PRODUCT_CASE`），并非已部署生产 SaaS 后端；前端交互原型可演示解析逻辑，但数据库事务、真实支付回调、AI 经营报告生成均需显式标注实现边界。
4. **移动原生 App 性能调优与热更新**：`d11-k3`/`d11-k4` 为选修概览，缺乏商店审核拒审案例与原生崩溃符号化排错卡。
5. **复杂分布式消息队列与 CDC 数据同步**：`mig-k-task-queue` 覆盖单机/轻量异步任务，不覆盖 Kafka / Debezium 类大规模事件总线。

## 9. 适合用作完整产品案例的业务场景

沿用仓库 `PRODUCT_CASE` 定义的**「团长订单助手 SaaS」（虚构演练/蓝图）**：
- 目标用户：每周开团 2–4 次、单团 30–150 单的社区团购团长与私房烘焙商家，手机办公，拒绝复杂学习成本。
- 为什么合适：同时串联了**前端移动端录入与表格预览、无登录/多租户登录鉴权、非结构化文本导入解析、事务性订单创建与金额核对、支付订阅回调与幂等、AI 经营周报与成本限额、监控告警与成本账**七大核心工程面。
- 关键声明：所有人数、价格、转化数字均为演示假设，界面中明确标注 `虚构演练/蓝图`，并区分「已实现交互演示」与「架构设计蓝图/待补充」。

## 10. 总页的信息架构建议

采用**“1 个统一控制台外壳 + 5 大核心视图 + 1 个 14 字段统一详情抽屉 + 底部图例与状态栏”**架构：
- 视图 1：`产品全景`（12 阶段交互流程图，展开任务/产出/前置/关联步骤）
- 视图 2：`全栈系统架构`（A–E 五层架构图，标注 `已实现` / `部分实现` / `待补充` / `可选扩展`）
- 视图 3：`业务运行与数据流`（团长订单助手 5 条端到端链路：流程图 + 时序图 + 异常分支 + 验收标准 + 内嵌可操作解析演示器）
- 视图 4：`开发交付与运维`（开发流程 + QA 矩阵 + CI/CD 流水线 + 运维体系 + BaaS/托管 vs 独立云服务器双架构对比）
- 视图 5：`知识体系映射`（可筛选覆盖矩阵 + 缺口清单 + Stage 0–9 / 19 步 / 出海 10 系统 / 商业通识总览）
