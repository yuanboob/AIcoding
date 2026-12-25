# FULLSTACK-MAP-MAPPING.md

> 全栈产品开发与交付全景图与 `AIvibecoding` 仓库（431 条 `ALL_ITEMS`）的精确映射表。所有 ID 均经过仓库模块实测校验，不含任何虚构 ID 或已淘汰黑名单工具。

## 1. 十二阶段产品生命周期映射

| 全景阶段 | 对应 19 步 | 对应 Stage | 出海十系统 | 关键真实知识 ID（已校验） | 必备等级 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 产品发现与需求验证 | 1–3 | Stage 0–1 | `research` | `d10-k1`, `d1-k6`, `d1-k9`, `pf-k-idea`, `pf-k-interview`, `pf-tpl-interview-record`, `pf-tpl-competitor-matrix`, `q-k-judge-tutorials`, `d10-k14` | 核心必备 |
| 02 产品规划与定义 | 4–5 | Stage 2, 8, 9 | `sales` | `d10-k3`, `pf-k-pricing`, `pf-tpl-pricing-sheet`, `d4-k3`, `d4-k2`, `tpl-1`, `u26-k-spec-driven`, `gh-k-spec-three`, `d10-k2` | 核心必备 |
| 03 产品设计 | 6 | Stage 1–2 | `brand` | `d5-k3`, `d5-k4`, `d5-k5`, `d5-k8`, `tool-17`, `tool-19`, `pf-k-ux`, `mig-k-css-layout` | 核心必备 |
| 04 技术架构设计 | 7–8 | Stage 0, 3, 4, 6, 8 | `product` | `d11-k6`, `sys-arch-layers`, `sys-arch-baas-vs-self`, `u26-k-dual-stack`, `d6-k1`, `d6-k2`, `d6-k3`, `d6-k5`, `d6-k6`, `q-k-thirdparty-api`, `mig-k-pg-vs-mysql`, `mig-k-orm-migration` | 核心必备 |
| 05 全栈开发 | 9–10 | Stage 2, 3, 7, 8 | `product`, `ai` | `d5-k2`, `mig-k-react-hooks`, `mig-k-ts-types`, `mig-k-backend-layers`, `mig-k-schema-errors`, `d4-k5`, `d4-k6`, `u26-k-four-piece`, `u26-k-agents-md`, `u26-k-agent-skills`, `gh-k-parallel-review`, `tpl-3` | 核心必备 |
| 06 测试与质量保证 | 11 | Stage 7–8 | `product` | `d8-k1`, `d8-k2`, `d8-k3`, `gh-k-golden-tasks`, `gh-k-browser-verify`, `gh-tool-promptfoo`, `gh-tool-playwright-mcp`, `d7-k7`, `u26-k-private-eval`, `mig-k-mock-llm` | 核心必备 |
| 07 构建与部署 | 12 | Stage 6–7 | `product`, `brand` | `d9-k1`, `d9-k2`, `d9-k3`, `mig-tool-ghactions`, `mig-tool-gitleaks`, `mig-k-cicd`, `mig-k-docker-multistage`, `mig-k-docker-compose`, `ops-k-nginx-caddy`, `ops-k-linux-daily`, `ops-k-ssh`, `ops-k-users-firewall` | 核心必备 |
| 08 产品上线 | 12 | Stage 6, 9 | `brand` | `tpl-6`, `tpl-7`, `pf-k-launch`, `d8-k6`, `ops-k-monitoring`, `ops-k-backup-drill`, `ops-k-ports-dns`, `ops-tool-certbot`, `tr-3`, `tr-4`, `tr-13` | 核心必备 |
| 09 收费与商业化 | 13 | Stage 3, 9 | `payment` | `d10-k4`, `pf-k-payment`, `d6-k5`, `tool-26`, `tool-27`, `tool-28`, `q-k-refund-reconciliation`, `q-k-account-quota`, `tr-6`, `soc-unit-margin`, `soc-unit-pricing-value` | 核心必备 |
| 10 用户增长 | 14–15 | Stage 1, 9 | `acquisition`, `sales` | `pf-k-growth`, `d10-k6`, `tool-30`, `tool-31`, `tool-32`, `pf-k-analytics`, `sc-content`, `pf-c-north-star`, `pf-tr-no-traffic`, `soc-unit-ltv-cac`, `soc-psych-trust` | 常用 |
| 11 产品运营 | 16–18 | Stage 9 | `support`, `automation`, `finance` | `pf-k-support`, `q-k-support-helpcenter`, `q-k-community`, `pf-k-finance-legal`, `u26-k-cn-compliance`, `q-k-privacy-terms`, `q-k-license-copyright`, `ops-k-cost-ledger`, `ops-k-incident`, `soc-fin-bookkeeping`, `soc-law-privacy` | 常用 |
| 12 持续迭代与规模化 | 16, 19 | Stage 7, 9 | `finance`, `automation` | `pf-k-iterate`, `pf-k-scale-exit`, `d9-k6`, `d9-k4`, `pf-c-retention`, `pf-c-gate`, `soc-personal-stoploss`, `soc-personal-decision`, `soc-org-when`, `soc-plat-owned`, `sc-freelance` | 进阶 |

> 注：以上所有 ID 均由 `src/utils/mapIntegrity.test.ts` 与 `src/data/realKnowledgeIndex.ts` 自动门禁校验，确保零断链、零虚构 ID、零淘汰黑名单工具。

## 2. 全栈系统架构 A–E 层映射

| 架构层 | 核心模块 | 实现状态 | 真实知识 ID |
| :--- | :--- | :--- | :--- |
| A 用户与展示层 | 交互界面 / 路由状态 / 表单校验 / 浏览器存储 / SEO | 部分实现（全景图与解析器已实现，多端为蓝图） | `d5-k1`, `d5-k2`, `d5-k3`, `d5-k4`, `d5-k5`, `d5-k8`, `mig-k-react-hooks`, `mig-k-ts-types`, `mig-k-browser-storage`, `d10-k6` |
| B 后端应用层 | REST API 契约 / 认证授权 / 订单业务 / 支付回调幂等 / 异步任务 / 限流 | 待补充（蓝图设计，前端提供模拟交互） | `d6-k1`, `d6-k3`, `d6-k5`, `d6-k6`, `d6-k7`, `mig-tool-fastapi`, `mig-k-backend-layers`, `mig-k-schema-errors`, `mig-k-task-queue`, `tr-6`, `tr-10` |
| C 数据工程层 | 关系型建模 / ORM 迁移 / 多租户隔离 / 文档解析切块 / 向量检索 / 备份恢复 | 待补充（蓝图设计） | `d6-k2`, `mig-k-pg-vs-mysql`, `mig-k-orm-migration`, `mig-k-pgvector`, `mig-k-tenant-isolation`, `mig-k-doc-parse`, `mig-k-chunking`, `mig-k-hybrid-search`, `ops-k-backup-drill`, `ops-k-db-ops` |
| D AI 与外部服务层 | LLM 接入 / 结构化输出 / 提示与上下文工程 / 支付网关 / 邮件通知 / 对象存储 | 部分实现（确定性订单解析器已实现；真实 LLM/支付为蓝图） | `d7-k1`, `d7-k2`, `d7-k3`, `d7-k4`, `d7-k5`, `d7-k6`, `d7-k7`, `d7-k8`, `q-k-token-billing`, `q-k-thirdparty-api`, `q-tool-object-storage`, `q-tool-email`, `tool-26`, `tool-27`, `tool-28` |
| E 工程与基础设施层 | Git 与门禁 / 测试与评测 / CI/CD / 容器部署 / Nginx 与 HTTPS / 监控告警 / 成本账 | 部分实现（本地构建/单测/TS 校验已实现；云端监控为蓝图） | `d2-k8`, `d8-k1`, `d8-k2`, `d9-k1`, `d9-k2`, `mig-tool-ghactions`, `mig-tool-gitleaks`, `ops-k-server-selection`, `ops-k-docker-prod`, `ops-k-nginx-caddy`, `ops-k-monitoring`, `ops-k-cost-ledger`, `tool-39` |

## 3. 五条核心业务运行与数据流映射（团长订单助手 SaaS 蓝图）

| 编号 | 业务流名称 | 核心目标 | 关联真实知识 ID |
| :--- | :--- | :--- | :--- |
| Flow A | 用户登录与租户隔离 | 微信/邮箱登录建立安全会话，确保团长只能访问本店数据 | `d6-k3`, `mig-k-tenant-isolation`, `mig-k-browser-storage`, `tr-10`, `d6-k7` |
| Flow B | 微信群接龙导入与解析 | 粘贴非结构化文本 → 规则清洗 + 结构化校验 → 预览确认入库 | `q-k-form-validation`, `d7-k3`, `mig-k-doc-parse`, `q-k-data-portability`, `d5-k4` |
| Flow C | 创建与核对团购订单 | 事务性写入订单与明细、服务端重算总额、防重复提交 | `d6-k1`, `d6-k2`, `d6-k5`, `mig-k-schema-errors`, `mig-k-orm-migration`, `d8-k1` |
| Flow D | 支付订阅与幂等回调 | 发起订阅下单 → 第三方支付 → 验签幂等回调 → 开通权益与对账 | `d6-k5`, `pf-k-payment`, `tool-26`, `tool-27`, `q-k-refund-reconciliation`, `tr-6` |
| Flow E | 生成 AI 经营报告 | 聚合周期订单 → 脱敏与限流计量 → LLM 结构化生成 → 评测与降级 | `d7-k1`, `d7-k2`, `d7-k3`, `d7-k7`, `d7-k8`, `q-k-token-billing`, `mig-k-fallback`, `mig-k-tpm-limit`, `gh-k-golden-tasks` |

## 4. 关键规范主条目（`CANONICAL_TOPICS`）

全景图所有交叉引用严格指向以下仓库唯一权威主条目，避免双口径分歧：
- Git：`d2-k8`
- MCP：`d7-k6`
- SEO：`d10-k6`
- 上下文工程：`d4-k4`
- RAG：`d7-k4`
- AGENTS.md：`u26-k-agents-md`
- Skills：`u26-k-agent-skills`
- Spec：`u26-k-spec-driven`
