/**
 * 十阶段学习路线（Stage 0–9）图解化数据
 * - 为每个阶段补充：所属学习大阶、一句话看懂、生活比方、学完能亲手做出什么、
 *   四步流程节点（用于 SVG 流向图）、常见走弯路对照（❌ / ✅）。
 * - 为 23 节跨阶段专项（p1）提供 4 大主题分组，避免长列表平铺。
 */

export type StagePhaseId = 'foundation' | 'core' | 'advanced';

export interface StagePhaseMeta {
  id: StagePhaseId;
  order: number;
  title: string;
  subtitle: string;
  stageNos: number[];
}

export const STAGE_PHASE_META: StagePhaseMeta[] = [
  {
    id: 'foundation',
    order: 1,
    title: '第一阶 · 筑基入门',
    subtitle: '先把电脑、网页和界面交互的地基打稳',
    stageNos: [0, 1, 2],
  },
  {
    id: 'core',
    order: 2,
    title: '第二阶 · 全栈主体',
    subtitle: '搭起接口契约、数据库向量与文档处理管线',
    stageNos: [3, 4, 5],
  },
  {
    id: 'advanced',
    order: 3,
    title: '第三阶 · 上线、AI 与经营',
    subtitle: '把软件部署上线、接入可靠 AI，并形成持续运营闭环',
    stageNos: [6, 7, 8, 9],
  },
];

export interface StageFlowNode {
  label: string;
  title: string;
  sub: string;
  tone: 'input' | 'process' | 'core' | 'output';
}

export interface StageVisualGuide {
  stageNo: number;
  phase: StagePhaseId;
  paceHint: string;
  headline: string;
  analogy: string;
  milestoneDemo: string;
  flowTitle: string;
  flowCaption: string;
  flowNodes: [StageFlowNode, StageFlowNode, StageFlowNode, StageFlowNode];
  mistakeContrast: {
    wrong: string;
    right: string;
  };
}

export const STAGE_VISUAL_GUIDES: StageVisualGuide[] = [
  {
    stageNo: 0,
    phase: 'foundation',
    paceHint: '建议 3–5 天',
    headline: '搞懂计算机、命令行、Git 与开发环境，避免“代码跑不动却无从下手”',
    analogy: '就像学做菜前先认识燃气灶、切菜板和冰箱：不用先背菜谱，但要知道工具在哪、出错往哪看。',
    milestoneDemo: '独立配置本地终端与编辑器，完成一次 Git 提交、建分支、回滚并运行最小脚本。',
    flowTitle: 'Stage 0 学习闭环：从认识机器到可回滚工作台',
    flowCaption: '每一步都围绕“能定位、能运行、能撤销”，这是后续让 AI 写代码时不翻车的前提。',
    flowNodes: [
      { label: '01 环境', title: '文件与命令行', sub: '路径 / 进程 / 端口', tone: 'input' },
      { label: '02 思维', title: '变量与函数', sub: '输入 → 处理 → 输出', tone: 'process' },
      { label: '03 护栏', title: 'Git 版本存档', sub: 'commit / branch / diff', tone: 'core' },
      { label: '04 产出', title: '可复现工作台', sub: '依赖锁定 + 能报错定位', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '死记硬背上百条 Linux 冷门命令或一上来啃数据结构算法刷题。',
      right: '只练日常高频 15 个操作（目录、端口、环境变量、Git 存档回滚），遇到问题学会看报错行号。',
    },
  },
  {
    stageNo: 1,
    phase: 'foundation',
    paceHint: '建议 4–7 天',
    headline: '打通浏览器如何把一份网页画出来、怎么通过 HTTP 与服务器说话',
    analogy: 'HTML 是毛坯房骨架，CSS 是软装油漆，JS 是水电开关，HTTP 是你和厨房之间的点菜单。',
    milestoneDemo: '手写一个自适应手机/电脑的静态网页，并在浏览器开发者工具里看懂一次请求的状态码与耗时。',
    flowTitle: 'Stage 1 网页渲染与通信图解',
    flowCaption: '先建立“网页 = 结构 + 样式 + 交互 + 请求”的直觉，再学 React 框架就不会像在背咒语。',
    flowNodes: [
      { label: '01 骨架', title: 'HTML 语义标签', sub: '标题 / 表单 / 列表', tone: 'input' },
      { label: '02 外观', title: 'CSS 弹性布局', sub: 'Flex / Grid / 响应式', tone: 'process' },
      { label: '03 交互', title: 'JS 事件与 DOM', sub: '点击 → 改数据 → 更新', tone: 'core' },
      { label: '04 通信', title: 'HTTP 请求响应', sub: 'GET / POST · 200 / 401', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '跳过原生 HTML/CSS/HTTP，直接让 AI 生成几千行 React 代码，按钮歪了都不知道改哪。',
      right: '学会用浏览器 F12 面板看盒模型和 Network 请求，能自己定位“样式问题还是接口报错”。',
    },
  },
  {
    stageNo: 2,
    phase: 'foundation',
    paceHint: '建议 1–2 周',
    headline: '用组件、类型护栏与五态状态机做出稳定不闪烁的现代前端应用',
    analogy: '像用标准化乐高积木拼整座商场：每个模块各司其职，TypeScript 就是插错了就插不进去的卡扣。',
    milestoneDemo: '完成一个多页面前端应用，覆盖加载中、空数据、报错重试、防重复提交与手机端适配。',
    flowTitle: 'Stage 2 前端工程化流水线',
    flowCaption: '优秀前端不是“画面好看”，而是把状态变化、类型错误和流式交互都管得井井有条。',
    flowNodes: [
      { label: '01 组件', title: 'React 状态驱动', sub: 'Props / State / Hook', tone: 'input' },
      { label: '02 护栏', title: 'TypeScript 契约', sub: '编译期拦下拼写与空值', tone: 'process' },
      { label: '03 状态', title: '五态与防抖', sub: '空 / 加载 / 流式 / 错 / 成', tone: 'core' },
      { label: '04 产出', title: '可交付界面', sub: 'Vite 构建 + 双端可用', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '只设计“有数据且网速飞快”的理想画面，忘了空态、报错态、按钮防连点与密钥隔离。',
      right: '每个异步按钮都考虑禁用防重提交，所有私密 API Key 绝不放在 `VITE_` 前端代码里。',
    },
  },
  {
    stageNo: 3,
    phase: 'core',
    paceHint: '建议 1–2 周',
    headline: '学会设计接口契约、身份权限、防篡改校验与幂等机制，守住服务端底线',
    analogy: '前端是餐厅大堂，后端是持牌后厨和收银台：价格算账、验票放行、防重复刷卡都必须在后厨做。',
    milestoneDemo: '搭建一个分层 API 服务，能校验输入、区分 401/403/400/500、拦截越权访问并防重复建单。',
    flowTitle: 'Stage 3 后端请求治理主干',
    flowCaption: '永远不要信任浏览器传来的金额、身份和 tenant_id，所有关键约束都由服务端重新核验。',
    flowNodes: [
      { label: '01 入口', title: 'Schema 参数校验', sub: '拒绝脏数据与超长输入', tone: 'input' },
      { label: '02 守门', title: '认证与授权', sub: '401 未登录 / 403 越权', tone: 'process' },
      { label: '03 事务', title: '幂等与失败设计', sub: '唯一键 / 超时重试 / 队列', tone: 'core' },
      { label: '04 产出', title: '稳定 API 契约', sub: '清晰错误码 + 审计日志', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '只在前端隐藏管理员按钮或传一个 `user_id` 参数就查库，以为用户看不到就安全。',
      right: '服务端从已验签会话里强行取出身份与租户 ID，对支付回调做签名校验和 `event_id` 去重。',
    },
  },
  {
    stageNo: 4,
    phase: 'core',
    paceHint: '建议 1–2 周',
    headline: '用关系数据库稳稳存下业务账本，再叠加 pgvector 让系统听懂语义检索',
    analogy: '关系表像带严格编号的银行总账本，向量索引像按“意思相近”摆放的图书主题阅览室。',
    milestoneDemo: '设计含租户隔离的多表模型与迁移脚本，写出既能精确查订单、又能做混合语义召回的查询。',
    flowTitle: 'Stage 4 数据存储与混合检索结构',
    flowCaption: '首版优先用 PostgreSQL + pgvector 一库双用，少维护一套数据库同步就能少踩一半坑。',
    flowNodes: [
      { label: '01 建模', title: '表结构与外键', sub: '租户字段 + 整数分金额', tone: 'input' },
      { label: '02 演进', title: '索引与迁移', sub: '慢查排查 + 可回滚脚本', tone: 'process' },
      { label: '03 检索', title: 'BM25 + 向量', sub: '关键词与语义双路融合', tone: 'core' },
      { label: '04 产出', title: '可靠数据底座', sub: '零串租户 + 事务一致性', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '用浮点数存钱、给所有表缺失索引，或者为了炫技首版同时上 4 套不同数据库。',
      right: '金额一律整数“分”、查询必带 `tenant_id` 索引，先用 PG + pgvector 跑通再谈拆分。',
    },
  },
  {
    stageNo: 5,
    phase: 'core',
    paceHint: '建议 5–7 天',
    headline: '把杂乱的 PDF、Word 和网页清洗切成带页码元数据的高质量知识碎片',
    analogy: '做菜前先洗菜、去泥、切成一口大小并贴好保鲜标签，AI 厨师才不会把菜根和肉混在一起。',
    milestoneDemo: '搭建一条“上传去重 → 解析清洗 → 重叠滑窗切块 → 保留章节页码入库”的可重跑管线。',
    flowTitle: 'Stage 5 文档加工流水线（为 RAG 备料）',
    flowCaption: 'RAG 答不准往往不是大模型太笨，而是上游切块太碎、把关键条件和结论硬生生劈成两半。',
    flowNodes: [
      { label: '01 摄取', title: '上传与哈希去重', sub: '校验大小 / SHA-256', tone: 'input' },
      { label: '02 清洗', title: '多格式文本解析', sub: 'PDF / MD / 表格去噪', tone: 'process' },
      { label: '03 切块', title: '滑窗重叠分块', sub: '保完整语义 + 章节页码', tone: 'core' },
      { label: '04 产出', title: '可溯源索引库', sub: '支持单文档幂等重建', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '把整本 PDF 无重叠每 300 字硬切一刀，也不记录页码和标题来源。',
      right: '按标题层级切块并留 15%–25% 重叠窗口，每块带着文档名、章节和页码元数据。',
    },
  },
  {
    stageNo: 6,
    phase: 'advanced',
    paceHint: '建议 5–7 天',
    headline: '把只在自己电脑能跑的程序，安全稳定地搬上公网服务器并自动配好 HTTPS',
    analogy: '就像把在家做好的成品搬进带门禁、消防、门牌号和快递窗口的正式门店对外营业。',
    milestoneDemo: '用 Docker Compose 编排前后端与数据库，配置反向代理 HTTPS、环境变量隔离与公网可访问域名。',
    flowTitle: 'Stage 6 上线部署标准链路',
    flowCaption: '用容器锁死运行环境，避免“我电脑上明明好好的，一放到服务器就报错”。',
    flowNodes: [
      { label: '01 打包', title: 'Docker 镜像', sub: '锁定系统与依赖版本', tone: 'input' },
      { label: '02 隔离', title: '环境与密钥注入', sub: 'dev / prod 分离 · .env', tone: 'process' },
      { label: '03 网关', title: 'Nginx / HTTPS', sub: '域名解析 + TLS 证书', tone: 'core' },
      { label: '04 产出', title: '公网稳定站点', sub: '数据库仅走内网 + 可回滚', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '直接把数据库 5432 端口暴露给公网，或手改线上代码且没有回滚机制。',
      right: '数据库锁进内网容器网络，流量统一经 HTTPS 反代进入，发布失败可一键切回旧镜像。',
    },
  },
  {
    stageNo: 7,
    phase: 'advanced',
    paceHint: '贯穿 S0–S9',
    headline: '建立测试门禁、密钥安全扫描、AI 代码审查与可观测日志，让交付真正可控',
    analogy: '它不是上线前一天才补的大扫除，而是盖楼时每一层都必须通过的消防与承重验收。',
    milestoneDemo: '为项目接好 `tsc --noEmit`、核心单测、密钥扫描、越权核对与关键错误告警。',
    flowTitle: 'Stage 7 横切质量与安全门禁',
    flowCaption: 'AI 生成速度越快，越需要不讲人情的确定性验证门来拦住隐性 Bug 与安全漏洞。',
    flowNodes: [
      { label: '01 静态', title: '类型与依赖扫描', sub: 'tsc / Lint / SBOM', tone: 'input' },
      { label: '02 测试', title: '核心逻辑单测', sub: '金额 / 幂等 / 越权用例', tone: 'process' },
      { label: '03 安全', title: '密钥与防注入', sub: '无硬编码 + 限流边界', tone: 'core' },
      { label: '04 产出', title: '可审计发布门', sub: '绿灯放行 + 失败可定位', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '等整个系统写完准备上线时才想起来补测试和安全，发现牵一发动全身。',
      right: '从 Stage 0 起同步使用 Git、类型检查和最小核心单测，把缺陷挡在写出的那一刻。',
    },
  },
  {
    stageNo: 8,
    phase: 'advanced',
    paceHint: '建议 1–2 周',
    headline: '把概率性的大模型关进确定性护栏里：有据可查、低分拒答、超时兜底、可评测',
    analogy: '别把 AI 当全知神仙，而是把它当聪明但偶尔爱胡说的新实习生——必须给资料、查出处、设抽检。',
    milestoneDemo: '做出一个带引用标注、低置信度诚实拒答、超时降级原文摘录且含黄金题集回归的 AI 功能。',
    flowTitle: 'Stage 8 生产级 AI 应用闭环',
    flowCaption: '真正能商用的 AI 产品靠的是检索依据、拒答阈值、降级策略和回归评测，而不是一句神提示词。',
    flowNodes: [
      { label: '01 编排', title: 'Prompt 与工具边界', sub: '结构化输出 + 指令隔离', tone: 'input' },
      { label: '02 依据', title: 'RAG 混合召回', sub: '带租户过滤 + 拒答阈值', tone: 'process' },
      { label: '03 兜底', title: '降级与成本限流', sub: 'Fallback + TPM 配额', tone: 'core' },
      { label: '04 产出', title: '黄金集回归飞轮', sub: '每次改动对比分数放行', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '没查到依据也让模型自由发挥瞎承诺，改完提示词只试 1 个例子就上线。',
      right: '设相似度拒答门禁和超时原文降级，用 30–50 道脱敏难题每次自动回归对比。',
    },
  },
  {
    stageNo: 9,
    phase: 'advanced',
    paceHint: '长期持续',
    headline: '让上线只是起点：管好告警备份、故障恢复、Token 账本与真实付费留存',
    analogy: '开店剪彩只完成了 20%，每天盘账、防停电、留好备用货、看顾客会不会再来复购才是生意。',
    milestoneDemo: '配置健康检查与 5xx 告警、演练一次异地备份恢复，并算清单个付费用户的毛利率。',
    flowTitle: 'Stage 9 运营、成本与可靠性飞轮',
    flowCaption: '软件寿命里 80% 的时间在运行维护，把监控、账本和用户反馈接通才能越跑越稳。',
    flowNodes: [
      { label: '01 守护', title: '拨测与错误告警', sub: '健康端点 / 日志追踪', tone: 'input' },
      { label: '02 容灾', title: '备份恢复演练', sub: 'pg_dump 异地真恢复', tone: 'process' },
      { label: '03 账本', title: '成本与计费对账', sub: 'Token 账本 / 退款回收', tone: 'core' },
      { label: '04 产出', title: '可持续商业闭环', sub: '毛利健康 + 留存迭代', tone: 'output' },
    ],
    mistakeContrast: {
      wrong: '以为“备份文件躺在硬盘里就没事”，且不知道每个用户到底花掉多少模型调用费。',
      right: '每季度真做一次恢复演练并记录耗时，按租户记账 Token 成本，绝不亏本盲目投流。',
    },
  },
];

export interface CrossStageThemeGroup {
  id: 'agent-safety' | 'rag-eval-cost' | 'frontend-auth-compliance' | 'billing-growth';
  title: string;
  subtitle: string;
  secIds: string[];
}

export const CROSS_STAGE_THEME_GROUPS: CrossStageThemeGroup[] = [
  {
    id: 'agent-safety',
    title: 'AI Agent 与安全边界',
    subtitle: '让智能体能执行任务，但始终关在可审计、不越权的沙盒里',
    secIds: ['p1-agent-sandbox', 'p1-mcp-auth', 'p1-parallel-agents', 'p1-browser-agent', 'p1-ai-labeling'],
  },
  {
    id: 'rag-eval-cost',
    title: 'RAG、评测与推理成本',
    subtitle: '把“感觉还行”变成可量化的回归分数与可控的 Token 账单',
    secIds: [
      'p1-eval-driven',
      'p1-llm-tracing',
      'p1-embedding-drift',
      'p1-multimodal-rag',
      'p1-extraction-eval',
      'p1-finetune-distill',
      'p1-inference-cost',
    ],
  },
  {
    id: 'frontend-auth-compliance',
    title: '前端体验、现代登录与合规',
    subtitle: '渲染选型、真实性能指标、Passkeys/OAuth 与隐私数据驻留',
    secIds: [
      'p1-rendering',
      'p1-cwv',
      'p1-i18n-realtime-offline',
      'p1-passkeys-oauth',
      'p1-sbom-supply-chain',
      'p1-accessibility',
      'p1-privacy-residency',
    ],
  },
  {
    id: 'billing-growth',
    title: '订阅生命周期与商业增长',
    subtitle: '把试用、续费、定价实验与企业级 B2B 交易做成闭环',
    secIds: ['p1-subscription-lifecycle', 'p1-pricing-experiments', 'p1-growth-funnel', 'p1-b2b-basics'],
  },
];

export function getStageVisualGuide(stageNo: number): StageVisualGuide {
  return STAGE_VISUAL_GUIDES.find((g) => g.stageNo === stageNo) ?? STAGE_VISUAL_GUIDES[0];
}
