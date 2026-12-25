/**
 * 自动从 AIvibecoding 仓库真实数据生成（精简治理后 431 条 ALL_ITEMS 口径）。
 * 禁止编造不存在的知识 ID；所有引用由 src/utils/mapIntegrity.test.ts 校验。
 */
export type RealKnowledgeKind = 'knowledge' | 'tool' | 'concept' | 'scenario' | 'template' | 'trouble';

export interface RealKnowledgeItem {
  id: string;
  kind: RealKnowledgeKind;
  title: string;
  level: string;
  category: string;
  summary: string;
  acceptance: string[];
  practice: string;
  related: string[];
}

export interface RepoProductStep {
  id: string;
  no: number;
  phaseId: string;
  title: string;
  short: string;
  role: string;
  duration: string;
  goal: string;
  outputs: string[];
  stageNos: number[];
  itemIds: string[];
}

export interface RepoGuideStage {
  no: number;
  title: string;
  goal: string;
  prereq: string;
  output: string;
}

export interface RepoBizSystem {
  id: string;
  no: number;
  name: string;
  question: string;
  goal: string;
  stageNos: number[];
  productSteps: number[];
  itemIds: string[];
}

export interface RepoCanonicalTopic {
  key: string;
  mainId: string;
  related: string[];
}

export const REAL_KNOWLEDGE_TOTAL = 431;

export const REAL_KNOWLEDGE_ITEMS: RealKnowledgeItem[] = [
  {
    "id": "d1-k1",
    "kind": "knowledge",
    "title": "什么是 AI 编程",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "用自然语言描述需求，由 AI 生成、修改、解释代码，人负责目标与验收。",
    "acceptance": [],
    "practice": "让 AI 做一个单页小工具，逐项检查它是否满足你写下的 3 条要求",
    "related": []
  },
  {
    "id": "d1-k2",
    "kind": "knowledge",
    "title": "四层范式：Vibe / Spec / Agentic / Harness",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "从随口描述、写规格、让智能体自主执行，到用规则与门禁约束智能体，四层递进。",
    "acceptance": [],
    "practice": "同一需求分别用一句话和一份小规格让 AI 实现，对比返工次数",
    "related": [
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing",
      "d4-k3"
    ]
  },
  {
    "id": "d1-k3",
    "kind": "knowledge",
    "title": "AI 的能力边界与幻觉",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "AI 会自信地编造不存在的 API、参数和事实，必须验证。",
    "acceptance": [],
    "practice": "故意问一个冷门库的函数，再去官方文档核对是否存在",
    "related": []
  },
  {
    "id": "d1-k4",
    "kind": "knowledge",
    "title": "人与 AI 的分工",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "人定目标、边界和验收标准；AI 负责生成、执行、解释。",
    "acceptance": [],
    "practice": "写下你的产品 3 条验收标准，让 AI 对照自检并报告",
    "related": []
  },
  {
    "id": "d1-k6",
    "kind": "knowledge",
    "title": "产品从 0 到 1 全流程",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "选题→验证→设计→开发→上线→收费→获客→运营，缺一环都活不下去。",
    "acceptance": [],
    "practice": "用一页纸写清你的想法在八个环节各准备怎么做",
    "related": []
  },
  {
    "id": "d1-k7",
    "kind": "knowledge",
    "title": "成本意识与安全红线",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "工具订阅、模型调用、服务器都是真金白银；Key 和用户数据是红线。",
    "acceptance": [],
    "practice": "列出你当前所有订阅与调用成本，算出月总支出",
    "related": []
  },
  {
    "id": "d1-k9",
    "kind": "knowledge",
    "title": "AI 编程的真实预期管理",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "AI 把开发门槛降到地板，但选题、获客、运营、合规的门槛一点没降。",
    "acceptance": [],
    "practice": "写下你的产品上线后每周要做的 5 件运营动作",
    "related": []
  },
  {
    "id": "d2-k1",
    "kind": "knowledge",
    "title": "文件、路径与扩展名",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "电脑里一切皆文件；路径是文件的地址，扩展名决定文件类型。",
    "acceptance": [],
    "practice": "在终端用 cd/ls 走一遍你的项目目录，说清每个文件干什么",
    "related": [
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "d2-k2",
    "kind": "knowledge",
    "title": "终端与命令行",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "用文字命令操作电脑，是智能体干活的地方，你至少要看得懂。",
    "acceptance": [],
    "practice": "让 AI 解释一条命令的每个参数，再决定是否执行",
    "related": []
  },
  {
    "id": "d2-k3",
    "kind": "knowledge",
    "title": "环境变量与 .env",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "把 Key、密码等配置放在代码之外的变量里，本地常用 .env 文件。",
    "acceptance": [],
    "practice": "把一个测试 Key 放进 .env，确认代码能读到且 Git 里看不到",
    "related": []
  },
  {
    "id": "d2-k4",
    "kind": "knowledge",
    "title": "前端、后端、数据库、API 分工",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "前端管界面，后端管逻辑，数据库管存储，API 是它们之间的传话筒。",
    "acceptance": [],
    "practice": "画一张图：你的产品里界面、逻辑、数据各在哪",
    "related": []
  },
  {
    "id": "d2-k5",
    "kind": "knowledge",
    "title": "域名、DNS 与 HTTPS",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "域名是门牌号，DNS 是查号台，HTTPS 是加密通道。",
    "acceptance": [],
    "practice": "查一个你常用网站的 DNS 解析记录，看懂 A/CNAME 是什么",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "d2-k6",
    "kind": "knowledge",
    "title": "变量、条件、循环、函数、JSON",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "编程的五块积木，看懂 AI 代码的最低门槛。",
    "acceptance": [],
    "practice": "让 AI 用生活例子讲一遍这五样，再指认一段代码里的它们",
    "related": []
  },
  {
    "id": "d2-k7",
    "kind": "knowledge",
    "title": "报错阅读与调试",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "报错信息不是天书：它通常写了在哪、什么错、为什么。",
    "acceptance": [],
    "practice": "故意写个错误，读懂报错指出的问题位置",
    "related": []
  },
  {
    "id": "d2-k8",
    "kind": "knowledge",
    "title": "Git 与 GitHub",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "Git 是代码的时光机，GitHub 是云端仓库；AI 改坏了能一键回滚。",
    "acceptance": [],
    "practice": "初始化一个仓库，做两次提交并回滚到第一次",
    "related": []
  },
  {
    "id": "d2-k9",
    "kind": "knowledge",
    "title": "包管理与依赖",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "项目用到的第三方库叫依赖，用 npm/pnpm 等工具安装管理。",
    "acceptance": [],
    "practice": "打开一个项目的 package.json，说清每个依赖干什么",
    "related": []
  },
  {
    "id": "d3-k1",
    "kind": "knowledge",
    "title": "工具选型总原则",
    "level": "必备",
    "category": "AI 编程工具全景",
    "summary": "先想清做什么、给谁用、预算多少，再选工具；没有最好的，只有最合适的。",
    "acceptance": [],
    "practice": "用六个维度给两个候选工具打分再决定",
    "related": []
  },
  {
    "id": "d3-k2",
    "kind": "knowledge",
    "title": "零代码 / 低代码 AI 建站",
    "level": "必备",
    "category": "AI 编程工具全景",
    "summary": "一句话生成页面和简单应用，适合原型、落地页、个人网站。",
    "acceptance": [],
    "practice": "用零代码工具做一个落地页并绑定自己的域名",
    "related": []
  },
  {
    "id": "d3-k3",
    "kind": "knowledge",
    "title": "AI 代码编辑器",
    "level": "必备",
    "category": "AI 编程工具全景",
    "summary": "在 IDE 里边看代码边让 AI 改，适合长期项目与全栈应用。",
    "acceptance": [],
    "practice": "在编辑器里让 AI 跨两个文件完成一次小功能",
    "related": []
  },
  {
    "id": "d3-k4",
    "kind": "knowledge",
    "title": "CLI 编程智能体",
    "level": "常用",
    "category": "AI 编程工具全景",
    "summary": "在终端里读项目、改文件、跑命令、做完整任务，自主程度较高也最需约束。",
    "acceptance": [],
    "practice": "让 CLI 智能体先出计划、你批准后再执行一个小任务",
    "related": []
  },
  {
    "id": "d3-k5",
    "kind": "knowledge",
    "title": "模型选型",
    "level": "常用",
    "category": "AI 编程工具全景",
    "summary": "不同模型在能力、速度、价格、中文、上下文长度上各有取舍。",
    "acceptance": [],
    "practice": "同一任务用两个模型各做一次，比较质量与成本",
    "related": []
  },
  {
    "id": "d4-k1",
    "kind": "knowledge",
    "title": "提示词基础结构",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "提示词降为上下文工程的子集：目标+背景+约束+示例+输出格式仍有用，但决定质量的是全程信息架构；咒语式技巧新模型收益递减。",
    "acceptance": [],
    "practice": "用五件套重写一个你最近失败的提示词",
    "related": []
  },
  {
    "id": "d4-k2",
    "kind": "knowledge",
    "title": "需求澄清",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "动手前先问清：用户是谁、场景、权限、异常、非目标。",
    "acceptance": [],
    "practice": "让 AI 对你的需求提 5 个问题，逐个回答后再开工",
    "related": []
  },
  {
    "id": "d4-k3",
    "kind": "knowledge",
    "title": "规格文档（SPEC）",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "把需求写成可验收的文档：功能、规则、验收标准、待确认项。",
    "acceptance": [],
    "practice": "用模板库的规格模板为一个小功能写一页规格",
    "related": []
  },
  {
    "id": "d4-k4",
    "kind": "knowledge",
    "title": "上下文工程",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "方法论核心（2026 主口径）：write/select/compress/isolate 管理全程信息架构——指令、工具定义、检索、记忆、工具结果的预算；长窗口不等于可塞满（context rot）。",
    "acceptance": [],
    "practice": "为你的项目写一份 AGENTS.md：规则、命令、禁区",
    "related": []
  },
  {
    "id": "d4-k5",
    "kind": "knowledge",
    "title": "任务拆分与小步验证",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "把大任务拆成小步，每步可验证、可回滚，AI 才不容易翻车。",
    "acceptance": [],
    "practice": "把一个功能拆成 5 步，每步写明怎么验证",
    "related": []
  },
  {
    "id": "d4-k6",
    "kind": "knowledge",
    "title": "代码审查：看 diff",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "AI 改了什么要逐行看：有没有越权、异常、无关改动。",
    "acceptance": [],
    "practice": "让 AI 改一个功能，你逐行读 diff 并挑出一个问题",
    "related": []
  },
  {
    "id": "d4-k7",
    "kind": "knowledge",
    "title": "Agent Skills：沉淀可复用流程（SKILL.md）",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "开放标准技能包：文件夹+frontmatter 触发描述+脚本/参考资料，2026-10-22 捐入 AAIF；第三方 skill 按供应链审查。",
    "acceptance": [],
    "practice": "把你重复做三次的流程写成一页操作手册",
    "related": []
  },
  {
    "id": "d5-k1",
    "kind": "knowledge",
    "title": "HTML / CSS / JavaScript 直觉",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "HTML 是骨架，CSS 是外观，JS 是行为；看懂三者分工即可指挥 AI。",
    "acceptance": [],
    "practice": "在浏览器开发者工具里改一个元素的颜色和文字",
    "related": []
  },
  {
    "id": "d5-k2",
    "kind": "knowledge",
    "title": "组件、状态、路由",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "现代前端三概念：组件拼页面，状态记变化，路由管跳转。",
    "acceptance": [],
    "practice": "说清你产品每个页面对应什么网址、什么状态",
    "related": []
  },
  {
    "id": "d5-k3",
    "kind": "knowledge",
    "title": "产品页面类型",
    "level": "必备",
    "category": "前端与产品界面",
    "summary": "落地页、工具页、列表、详情、后台、付费墙，各有固定套路。",
    "acceptance": [],
    "practice": "拆解一个你喜欢的产品，标注它每个页面类型",
    "related": []
  },
  {
    "id": "d5-k4",
    "kind": "knowledge",
    "title": "状态设计：加载/空/错/成功",
    "level": "必备",
    "category": "前端与产品界面",
    "summary": "每个界面都要想好四种状态，否则用户只看到白屏和转圈。",
    "acceptance": [],
    "practice": "为你的核心页面补齐四种状态的文案",
    "related": []
  },
  {
    "id": "d5-k5",
    "kind": "knowledge",
    "title": "移动端与触控",
    "level": "必备",
    "category": "前端与产品界面",
    "summary": "多数用户在手机上打开；按钮够大、单列布局、底部安全区都要考虑。",
    "acceptance": [],
    "practice": "用真机打开你的页面，单手完成核心操作",
    "related": []
  },
  {
    "id": "d5-k7",
    "kind": "knowledge",
    "title": "性能与图片",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "打开慢=用户走；图片通常是体积大头。",
    "acceptance": [],
    "practice": "测一次页面加载体积，找出最大的三个文件",
    "related": []
  },
  {
    "id": "d5-k8",
    "kind": "knowledge",
    "title": "无障碍与可读性",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "让所有人都能用：语义标签、足够对比度、可点区域、键盘可达。",
    "acceptance": [],
    "practice": "只用键盘走一遍你的核心流程",
    "related": []
  },
  {
    "id": "d6-k1",
    "kind": "knowledge",
    "title": "API 与 REST",
    "level": "必备",
    "category": "后端、API 与数据库",
    "summary": "API 是程序之间的约定：发什么请求、回什么数据、出错怎么办。",
    "acceptance": [],
    "practice": "用浏览器或工具调一次公开 API，看懂返回的 JSON",
    "related": []
  },
  {
    "id": "d6-k2",
    "kind": "knowledge",
    "title": "数据库基础",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "表像 Excel 工作表，字段是列，记录是行；约束与索引保正确与速度。",
    "acceptance": [],
    "practice": "为你的产品画出表结构：每张表、每个字段、关系",
    "related": [
      "mig-k-pg-vs-mysql",
      "mig-k-orm-migration",
      "d6-k6",
      "mig-k-pgvector",
      "ops-k-db-ops",
      "deep-c-acid",
      "ops-k-backup-drill",
      "sc-kb"
    ]
  },
  {
    "id": "d6-k3",
    "kind": "knowledge",
    "title": "登录、会话与权限",
    "level": "必备",
    "category": "后端、API 与数据库",
    "summary": "登录证明你是谁，权限决定你能干什么；两者缺一不可。",
    "acceptance": [],
    "practice": "用普通账号尝试访问管理员接口，确认被拒绝",
    "related": []
  },
  {
    "id": "d6-k4",
    "kind": "knowledge",
    "title": "文件上传与对象存储",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "用户上传的文件放对象存储，数据库只存地址。",
    "acceptance": [],
    "practice": "为上传功能写明允许类型、大小上限、存储位置",
    "related": [
      "mig-k-doc-parse",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "mig-k-hybrid-search",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation",
      "mig-tr-rag-leak"
    ]
  },
  {
    "id": "d6-k5",
    "kind": "knowledge",
    "title": "支付回调与幂等",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "支付结果以服务器回调为准；同一回调可能来多次，必须防重复。",
    "acceptance": [],
    "practice": "画出你的订单状态流转与每个状态的触发条件",
    "related": []
  },
  {
    "id": "d6-k6",
    "kind": "knowledge",
    "title": "限流、超时、重试",
    "level": "进阶",
    "category": "后端、API 与数据库",
    "summary": "保护自己不被刷爆，也保护用户体验不被拖死。",
    "acceptance": [],
    "practice": "为 AI 接口设单用户每日上限并测试超限提示",
    "related": []
  },
  {
    "id": "d6-k7",
    "kind": "knowledge",
    "title": "后端安全常识",
    "level": "必备",
    "category": "后端、API 与数据库",
    "summary": "注入、越权、XSS、CSRF、Key 泄露——五大常见死法。",
    "acceptance": [],
    "practice": "检查你的项目：Key 在哪、接口是否都验权",
    "related": []
  },
  {
    "id": "d7-k1",
    "kind": "knowledge",
    "title": "大模型基础概念",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "LLM 按概率生成文字；Token 是计费单位；上下文是它的工作记忆。",
    "acceptance": [],
    "practice": "算一次：你的产品单次调用大概多少 Token、多少钱",
    "related": []
  },
  {
    "id": "d7-k2",
    "kind": "knowledge",
    "title": "API 调用与流式输出",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "产品里调模型走 API；流式输出让用户边生成边看，体验大不同。",
    "acceptance": [],
    "practice": "做一个流式输出的小演示并测试中断恢复",
    "related": [
      "mig-k-css-layout",
      "mig-k-http-codes",
      "mig-k-sse-ws",
      "d5-k1",
      "mig-k-browser-storage",
      "concept-26",
      "mig-k-nginx-sse",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "d7-k3",
    "kind": "knowledge",
    "title": "结构化输出",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "让模型按固定 JSON 格式回答，程序才能可靠使用。",
    "acceptance": [],
    "practice": "定义一个三字段 Schema，让模型稳定输出并校验",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo",
      "d7-k5"
    ]
  },
  {
    "id": "d7-k4",
    "kind": "knowledge",
    "title": "RAG 知识库问答（Agentic RAG 主线）",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "主线：混合检索（BM25+向量）+rerank+层级索引+检索即工具，强制引用与权限过滤；朴素切块→向量→top-k 降为入门演示，pgvector 往往够用。",
    "acceptance": [],
    "practice": "用 5 篇文档做一个能标注出处的问答小工具",
    "related": [
      "d6-k4",
      "mig-k-doc-parse",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "mig-k-hybrid-search",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation",
      "mig-tr-rag-leak"
    ]
  },
  {
    "id": "d7-k5",
    "kind": "knowledge",
    "title": "Agent 与工具调用",
    "level": "进阶",
    "category": "AI 应用开发",
    "summary": "让模型自己决定调用什么工具、分几步完成任务。",
    "acceptance": [],
    "practice": "设计一个两步 Agent：查数据→生成报告，含停止条件",
    "related": []
  },
  {
    "id": "d7-k6",
    "kind": "knowledge",
    "title": "MCP 2026 与 Skills：标准插口与可复用流程",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "MCP 2026-07-28 无状态版连工具/数据，Skills 沉淀流程；两者都进 AAIF 治理，来源审查与最小权限必备。",
    "acceptance": [],
    "practice": "列出你想接的外部工具及每个需要的最小权限",
    "related": []
  },
  {
    "id": "d7-k7",
    "kind": "knowledge",
    "title": "评测（Eval）",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "没有评测就没有改进：用固定样例集量化 AI 功能好坏。",
    "acceptance": [],
    "practice": "为你的 AI 功能写 10 条样例并给当前版本打分",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo",
      "d7-k5"
    ]
  },
  {
    "id": "d7-k8",
    "kind": "knowledge",
    "title": "AI 安全：注入与外泄",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "用户输入、网页内容、文档都可能藏指令，诱导 AI 越权或泄密。",
    "acceptance": [],
    "practice": "尝试用一句话诱导你的 AI 泄露系统设定，看它是否守住",
    "related": []
  },
  {
    "id": "d7-k9",
    "kind": "knowledge",
    "title": "多模态：图像、语音、视频模型",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "除文字外，识图、生图、语音合成/识别、视频生成都是可组合的能力。",
    "acceptance": [],
    "practice": "用识图+文字模型做一个拍照答疑小演示并算单次成本",
    "related": []
  },
  {
    "id": "d7-k10",
    "kind": "knowledge",
    "title": "本地模型与开源模型",
    "level": "选修",
    "category": "AI 应用开发",
    "summary": "在自己电脑/服务器跑开源模型，数据不出门，边际成本低。",
    "acceptance": [],
    "practice": "用本地推理运行时跑一个小模型并测速度",
    "related": []
  },
  {
    "id": "d8-k1",
    "kind": "knowledge",
    "title": "测试分层",
    "level": "常用",
    "category": "工程化、质量与安全",
    "summary": "单元测小函数、集成测模块协作、E2E 测完整流程；支付与权限必测。",
    "acceptance": [],
    "practice": "为核心功能写 3 条测试：正常、边界、越权",
    "related": []
  },
  {
    "id": "d8-k2",
    "kind": "knowledge",
    "title": "类型检查与构建门禁",
    "level": "常用",
    "category": "工程化、质量与安全",
    "summary": "提交前自动跑类型检查、Lint、构建，把低级错误挡在门外。",
    "acceptance": [],
    "practice": "给项目加一条命令跑完全部检查并在提交前执行",
    "related": []
  },
  {
    "id": "d8-k3",
    "kind": "knowledge",
    "title": "调试排错方法论",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "复现→缩小→定位→修复→验证，五步走，不靠猜。",
    "acceptance": [],
    "practice": "用五步法处理你最近一个 bug 并记录过程",
    "related": []
  },
  {
    "id": "d8-k4",
    "kind": "knowledge",
    "title": "依赖与供应链安全",
    "level": "进阶",
    "category": "工程化、质量与安全",
    "summary": "每个第三方包都是引入的信任；版本、许可证、来源都要看。",
    "acceptance": [],
    "practice": "核查你项目三个依赖的维护状态与许可证",
    "related": []
  },
  {
    "id": "d8-k5",
    "kind": "knowledge",
    "title": "密钥与权限治理",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "最小权限、定期轮换、沙箱隔离、危险操作审批。",
    "acceptance": [],
    "practice": "盘点你所有 Key：在哪、权限多大、何时轮换",
    "related": []
  },
  {
    "id": "d8-k6",
    "kind": "knowledge",
    "title": "备份、恢复与回滚",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "没演练过的备份等于没有备份；发布要能一键回滚。",
    "acceptance": [],
    "practice": "把你的数据备份并实际恢复到一个临时环境",
    "related": []
  },
  {
    "id": "d8-k7",
    "kind": "knowledge",
    "title": "可观测性",
    "level": "进阶",
    "category": "工程化、质量与安全",
    "summary": "日志、指标、告警、用户反馈，让你知道产品正在发生什么。",
    "acceptance": [],
    "practice": "为核心接口加日志与一个错误告警",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "d9-k1",
    "kind": "knowledge",
    "title": "环境：本地 / 测试 / 生产",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "三套环境隔离，生产数据与测试数据永不混用。",
    "acceptance": [],
    "practice": "写清你的产品三套环境各在哪、数据如何隔离",
    "related": []
  },
  {
    "id": "d9-k2",
    "kind": "knowledge",
    "title": "部署方式选型",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "静态托管、云服务器、容器、Serverless，各适合不同阶段。",
    "acceptance": [],
    "practice": "对比两种部署方式的月成本与维护工作量",
    "related": [
      "mig-k-linux-hardening",
      "mig-k-docker-multistage",
      "mig-k-docker-compose",
      "mig-k-nginx-sse",
      "ops-k-nginx-caddy",
      "tpl-6",
      "mig-tr-sse-buffer",
      "sc-site"
    ]
  },
  {
    "id": "d9-k3",
    "kind": "knowledge",
    "title": "备案与海外部署",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "国内服务器需 ICP 备案；海外免备案但访问速度与支付受影响。",
    "acceptance": [],
    "practice": "确认你的目标用户在哪，倒推部署位置",
    "related": []
  },
  {
    "id": "d9-k4",
    "kind": "knowledge",
    "title": "成本账",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "模型、服务器、数据库、存储、带宽、订阅——每月算一笔总账。",
    "acceptance": [],
    "practice": "用模板库成本表算你的月成本与盈亏平衡用户数",
    "related": []
  },
  {
    "id": "d9-k5",
    "kind": "knowledge",
    "title": "防刷与降级",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "限流、缓存、降级、验证码，保护额度与服务可用性。",
    "acceptance": [],
    "practice": "为最贵的接口加限流并模拟超限",
    "related": []
  },
  {
    "id": "d9-k6",
    "kind": "knowledge",
    "title": "发布与灰度回滚",
    "level": "进阶",
    "category": "部署、运维与成本",
    "summary": "新版本先小流量验证，出问题快速回滚。",
    "acceptance": [],
    "practice": "演练一次回滚到上一版本并计时",
    "related": []
  },
  {
    "id": "d10-k1",
    "kind": "knowledge",
    "title": "选题与需求验证",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "先证明有人要、愿意付钱，再投入开发。",
    "acceptance": [],
    "practice": "用落地页验证一个选题，收集 10 个真实邮箱再决定",
    "related": []
  },
  {
    "id": "d10-k2",
    "kind": "knowledge",
    "title": "MVP 与优先级",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "最小可用产品只做核心价值一件事，其余都砍。",
    "acceptance": [],
    "practice": "写出你的 MVP 功能与非目标各 5 条",
    "related": []
  },
  {
    "id": "d10-k3",
    "kind": "knowledge",
    "title": "定价与变现模式",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "买断、订阅、点数、免费增值——按价值与成本结构选。",
    "acceptance": [],
    "practice": "算你的单用户月成本，倒推最低定价",
    "related": []
  },
  {
    "id": "d10-k4",
    "kind": "knowledge",
    "title": "收款路径：国内与出海",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "国内微信/支付宝需主体；出海可用 Stripe/Paddle 等，规则各异。",
    "acceptance": [],
    "practice": "对比两条收款路径的主体要求与费率（查官方）",
    "related": []
  },
  {
    "id": "d10-k6",
    "kind": "knowledge",
    "title": "SEO / GEO 入门",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "让搜索引擎与 AI 搜索都能找到并引用你的内容。",
    "acceptance": [],
    "practice": "写一篇解决具体问题的文章并提交收录",
    "related": []
  },
  {
    "id": "d11-k3",
    "kind": "knowledge",
    "title": "小程序",
    "level": "选修",
    "category": "产品形态与多端",
    "summary": "微信生态内免安装应用，适合国内社交传播与轻服务。",
    "acceptance": [],
    "practice": "查你的产品类目在小程序的资质要求（官方）",
    "related": []
  },
  {
    "id": "d11-k4",
    "kind": "knowledge",
    "title": "手机 App 与上架",
    "level": "选修",
    "category": "产品形态与多端",
    "summary": "跨平台框架一套代码双端；上架审核、内购、推送都有门槛。",
    "acceptance": [],
    "practice": "算一笔 App 双端上架与维护的年成本",
    "related": []
  },
  {
    "id": "d11-k6",
    "kind": "knowledge",
    "title": "形态选型对比",
    "level": "常用",
    "category": "产品形态与多端",
    "summary": "按用户在哪、审核成本、获客方式、变现通道四维选形态。",
    "acceptance": [],
    "practice": "用四维表给你的产品选形态并写理由",
    "related": []
  },
  {
    "id": "d12-k1",
    "kind": "knowledge",
    "title": "如何查官方文档",
    "level": "必备",
    "category": "资源、案例与排错百科",
    "summary": "AI 回答会过期，官方文档是最终依据；学会查文档是核心能力。",
    "acceptance": [],
    "practice": "为你用的工具找到官方文档并收藏更新日志页",
    "related": []
  },
  {
    "id": "mig-k-process-port",
    "kind": "knowledge",
    "title": "程序、进程、线程与端口",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "程序是文件，进程是运行中的程序，端口是服务对外窗口；看懂这三者，本地报错少一半。",
    "acceptance": [],
    "practice": "启动一个本地服务，查它监听的端口与进程，再优雅关闭",
    "related": [
      "d2-k1",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "mig-k-bind-host",
    "kind": "knowledge",
    "title": "127.0.0.1 与 0.0.0.0",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "127.0.0.1 只对本机开放，0.0.0.0 对所有网卡开放；容器与云服务器里绑错就连不上。",
    "acceptance": [],
    "practice": "把一个服务分别绑两个地址，用另一台设备/容器验证可达性",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "mig-k-path-venv",
    "kind": "knowledge",
    "title": "PATH、虚拟环境与依赖隔离",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "PATH 决定命令从哪找；Python venv 与 Node 版本管理让每个项目用自己的依赖。",
    "acceptance": [],
    "practice": "为一个项目建隔离环境并导出依赖清单，在干净目录复现安装",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "mig-k-async",
    "kind": "knowledge",
    "title": "异步与异常处理直觉",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "等网络、等模型、等文件时用异步不阻塞；异常要分清可恢复与不可恢复。",
    "acceptance": [],
    "practice": "写一个带超时与取消的请求，分别模拟成功、超时、取消",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "deep-k-command-dict",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "mig-k-project-docs",
    "kind": "knowledge",
    "title": "项目目录与工程文档体系",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "标准目录与文档让 AI 和人都能快速接手：结构、契约、运行方式、排障记录。",
    "acceptance": [],
    "practice": "给你的项目补 README 三件套：怎么跑、怎么测、怎么部署",
    "related": []
  },
  {
    "id": "mig-k-doc-layers",
    "kind": "knowledge",
    "title": "AGENTS.md / SPEC / CONTEXT / ADR 文档分层",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "给 AI 的文档分层加载：常驻规则短、功能契约准、长期事实稳、决策原因清。",
    "acceptance": [],
    "practice": "为项目建 AGENTS.md 与一份 SPEC，检查每行删掉 AI 是否会犯错",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing",
      "d4-k3"
    ]
  },
  {
    "id": "mig-k-agent-permissions",
    "kind": "knowledge",
    "title": "Agent 权限模型与人工确认闸口",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "能自动执行的放行，需人工确认的设闸：权限分级比事后审查便宜。",
    "acceptance": [],
    "practice": "列出你项目三类操作并分级：自动 / 确认 / 禁止",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-ai-doc-writing",
      "d4-k3"
    ]
  },
  {
    "id": "mig-k-ai-doc-writing",
    "kind": "knowledge",
    "title": "面向 AI 的文档写作规则",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "AI 是字面执行者：没写的它不会自动补，写模糊的它会猜。",
    "acceptance": [],
    "practice": "把你的一段需求改写成可验证条目：条件、动作、验收",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "d4-k3"
    ]
  },
  {
    "id": "mig-k-css-layout",
    "kind": "knowledge",
    "title": "CSS 盒模型与 Flex / Grid 布局",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "看懂盒模型与两种布局，AI 生成的界面你能改得动、排得齐。",
    "acceptance": [],
    "practice": "用 Flex 做聊天气泡行、用 Grid 做卡片墙，各在手机宽度验证",
    "related": [
      "mig-k-http-codes",
      "d7-k2",
      "mig-k-sse-ws",
      "d5-k1",
      "mig-k-browser-storage",
      "concept-26",
      "mig-k-nginx-sse",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-k-http-codes",
    "kind": "knowledge",
    "title": "HTTP 状态码矩阵",
    "level": "必备",
    "category": "前端与产品界面",
    "summary": "状态码是前后端的共同语言：先看码再看内容，排错快一倍。",
    "acceptance": [],
    "practice": "故意触发 401/403/404/429 各一次，记录前端该给用户的提示",
    "related": [
      "mig-k-css-layout",
      "d7-k2",
      "mig-k-sse-ws",
      "d5-k1",
      "mig-k-browser-storage",
      "concept-26",
      "mig-k-nginx-sse",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-k-sse-ws",
    "kind": "knowledge",
    "title": "SSE 与 WebSocket 实时通信选型",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "SSE 单向推送适合 AI 打字机；WebSocket 双向适合聊天与协作。",
    "acceptance": [],
    "practice": "对比你的场景：只需服务器推还是双向？据此选型并写理由",
    "related": [
      "mig-k-css-layout",
      "mig-k-http-codes",
      "d7-k2",
      "d5-k1",
      "mig-k-browser-storage",
      "concept-26",
      "mig-k-nginx-sse",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-k-browser-storage",
    "kind": "knowledge",
    "title": "浏览器存储矩阵：Cookie / LocalStorage / IndexedDB",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "三种存储容量、生命周期与安全标志不同；长对话与离线数据别塞错地方。",
    "acceptance": [],
    "practice": "为你的应用三类数据各选一种存储并写理由",
    "related": [
      "mig-k-css-layout",
      "mig-k-http-codes",
      "d7-k2",
      "mig-k-sse-ws",
      "d5-k1",
      "concept-26",
      "mig-k-nginx-sse",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-k-react-hooks",
    "kind": "knowledge",
    "title": "React Hooks 与不可变状态",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "组件是状态的函数；Hooks 管状态与副作用，更新保持不可变才可预测。",
    "acceptance": [],
    "practice": "写一个消息列表：新增、删除、清空都走不可变更新",
    "related": [
      "mig-k-ts-types",
      "mig-k-chat-state-machine",
      "mig-k-vite-env",
      "mig-tr-long-chat-lag",
      "mig-tool-nextjs",
      "mig-k-nginx-sse",
      "mig-tr-frontend-key",
      "mig-sc-state-machine"
    ]
  },
  {
    "id": "mig-k-ts-types",
    "kind": "knowledge",
    "title": "TypeScript 类型护栏与泛型直觉",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "类型在编译期拦截拼写、空值与形状错误，是给 AI 代码的护栏。",
    "acceptance": [],
    "practice": "给一个 API 响应定义类型并故意写错字段看报错",
    "related": [
      "mig-k-react-hooks",
      "mig-k-chat-state-machine",
      "mig-k-vite-env",
      "mig-tr-long-chat-lag",
      "mig-tool-nextjs",
      "mig-k-nginx-sse",
      "mig-tr-frontend-key",
      "mig-sc-state-machine"
    ]
  },
  {
    "id": "mig-k-chat-state-machine",
    "kind": "knowledge",
    "title": "AI 对话状态机",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "把对话界面建成状态机：空闲、连接、流式、完成、错误、已取消，防重提交与状态打架。",
    "acceptance": [],
    "practice": "画出你的对话五状态与转移条件，逐个模拟异常",
    "related": [
      "mig-k-react-hooks",
      "mig-k-ts-types",
      "mig-k-vite-env",
      "mig-tr-long-chat-lag",
      "mig-tool-nextjs",
      "mig-k-nginx-sse",
      "mig-tr-frontend-key",
      "mig-sc-state-machine"
    ]
  },
  {
    "id": "mig-k-vite-env",
    "kind": "knowledge",
    "title": "Vite 构建与前端环境变量隔离",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "Vite 靠原生 ESM 快速热更新；前端变量会进浏览器，秘密绝不能放。",
    "acceptance": [],
    "practice": "检查构建产物里有没有不该出现的字符串",
    "related": [
      "mig-k-react-hooks",
      "mig-k-ts-types",
      "mig-k-chat-state-machine",
      "mig-tr-long-chat-lag",
      "mig-tool-nextjs",
      "mig-k-nginx-sse",
      "mig-tr-frontend-key",
      "mig-sc-state-machine"
    ]
  },
  {
    "id": "mig-k-backend-layers",
    "kind": "knowledge",
    "title": "后端分层：Router / Service / Repository",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "接口、业务、数据三层分开，AI 改代码才不牵一发动全身。",
    "acceptance": [],
    "practice": "把一个接口按三层拆开，业务规则只留 Service",
    "related": [
      "deep-k-fastapi-sse",
      "mig-k-schema-errors",
      "deep-k-jwt-auth",
      "mig-k-task-queue",
      "mig-tool-fastapi",
      "mig-k-tenant-isolation",
      "mig-tpl-ai-review",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-k-schema-errors",
    "kind": "knowledge",
    "title": "Schema 校验与全局异常处理",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "入参先校验、错误统一格式：前端与用户都拿到可理解的失败。",
    "acceptance": [],
    "practice": "给一个接口加 Schema 与统一错误格式，逐个触发错误",
    "related": [
      "deep-k-fastapi-sse",
      "mig-k-backend-layers",
      "deep-k-jwt-auth",
      "mig-k-task-queue",
      "mig-tool-fastapi",
      "mig-k-tenant-isolation",
      "mig-tpl-ai-review",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-k-task-queue",
    "kind": "knowledge",
    "title": "后台任务与任务队列",
    "level": "进阶",
    "category": "后端、API 与数据库",
    "summary": "耗时几分钟的活别占着请求：入队、异步处理、完成通知。",
    "acceptance": [],
    "practice": "把一个耗时操作改成入队+状态查询并模拟失败重试",
    "related": [
      "deep-k-fastapi-sse",
      "mig-k-backend-layers",
      "mig-k-schema-errors",
      "deep-k-jwt-auth",
      "mig-tool-fastapi",
      "mig-k-tenant-isolation",
      "mig-tpl-ai-review",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-k-pg-vs-mysql",
    "kind": "knowledge",
    "title": "PostgreSQL 与 MySQL 选型",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "两者都能做业务库；需要向量、复杂查询与扩展时 PostgreSQL 更顺手。",
    "acceptance": [],
    "practice": "列你的数据需求（向量/全文/地理/事务）对照两库能力",
    "related": [
      "d6-k2",
      "mig-k-orm-migration",
      "d6-k6",
      "mig-k-pgvector",
      "ops-k-db-ops",
      "deep-c-acid",
      "ops-k-backup-drill",
      "sc-kb"
    ]
  },
  {
    "id": "mig-k-orm-migration",
    "kind": "knowledge",
    "title": "ORM 与数据库迁移 Migration",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "用代码定义表结构、用迁移记录每次变更，数据库演进可追溯可回滚。",
    "acceptance": [],
    "practice": "给一张表加字段：写迁移、执行、回滚各走一遍",
    "related": [
      "mig-k-pg-vs-mysql",
      "d6-k2",
      "d6-k6",
      "mig-k-pgvector",
      "ops-k-db-ops",
      "deep-c-acid",
      "ops-k-backup-drill",
      "sc-kb"
    ]
  },
  {
    "id": "mig-k-pgvector",
    "kind": "knowledge",
    "title": "pgvector 与向量距离",
    "level": "进阶",
    "category": "后端、API 与数据库",
    "summary": "在 PostgreSQL 里存向量并按相似度检索，业务权限与向量同库过滤。",
    "acceptance": [],
    "practice": "建一张带向量列的表，插入样例并按余弦距离查最近邻",
    "related": [
      "mig-k-pg-vs-mysql",
      "d6-k2",
      "mig-k-orm-migration",
      "d6-k6",
      "ops-k-db-ops",
      "deep-c-acid",
      "ops-k-backup-drill",
      "sc-kb"
    ]
  },
  {
    "id": "mig-k-doc-parse",
    "kind": "knowledge",
    "title": "文档解析与文本清洗",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "PDF/Word 先提取结构再清洗噪音，RAG 质量从入口决定。",
    "acceptance": [],
    "practice": "解析一份带标题的文档，检查层级与页码是否保留",
    "related": [
      "d6-k4",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "mig-k-hybrid-search",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation",
      "mig-tr-rag-leak"
    ]
  },
  {
    "id": "mig-k-chunking",
    "kind": "knowledge",
    "title": "文本切块 Chunking 与 Overlap",
    "level": "进阶",
    "category": "后端、API 与数据库",
    "summary": "切块决定检索粒度：太碎丢上下文，太大稀释相关性，重叠防边界截断。",
    "acceptance": [],
    "practice": "同一文档用两种切块策略跑 10 个问题对比命中",
    "related": [
      "d6-k4",
      "mig-k-doc-parse",
      "mig-k-tenant-isolation",
      "mig-k-hybrid-search",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation",
      "mig-tr-rag-leak"
    ]
  },
  {
    "id": "mig-k-tenant-isolation",
    "kind": "knowledge",
    "title": "多租户 RBAC 与向量元数据隔离",
    "level": "必备",
    "category": "后端、API 与数据库",
    "summary": "共享库也要隔离：检索前按租户与角色过滤，没有权限的数据不进提示词。",
    "acceptance": [],
    "practice": "用两个租户各传一份文档，交叉查询确认互不可见",
    "related": [
      "d6-k4",
      "mig-k-doc-parse",
      "mig-k-chunking",
      "mig-k-hybrid-search",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation",
      "mig-tr-rag-leak"
    ]
  },
  {
    "id": "mig-k-hybrid-search",
    "kind": "knowledge",
    "title": "混合检索：BM25 + 向量 + RRF 融合",
    "level": "进阶",
    "category": "AI 应用开发",
    "summary": "关键词抓精确、向量抓语义，融合排名兼得两者。",
    "acceptance": [],
    "practice": "构造含专有名词的问题，对比纯向量与混合检索命中",
    "related": [
      "d6-k4",
      "mig-k-doc-parse",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation",
      "mig-tr-rag-leak"
    ]
  },
  {
    "id": "mig-k-tool-calling-hitl",
    "kind": "knowledge",
    "title": "受控工具调用与人工确认 HITL",
    "level": "进阶",
    "category": "AI 应用开发",
    "summary": "Agent 能调工具才有用，能被刹车才敢用：参数校验、权限分级、人工闸口。",
    "acceptance": [],
    "practice": "设计一个查数据自动、发通知需确认的两步 Agent 并演练驳回",
    "related": [
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo",
      "d7-k5"
    ]
  },
  {
    "id": "mig-k-fallback",
    "kind": "knowledge",
    "title": "降级重试与多模型 Fallback",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "主模型超时或限流时自动切备选，产品不因一家故障停摆。",
    "acceptance": [],
    "practice": "模拟主模型 429，验证自动降级与用户提示",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo",
      "d7-k5"
    ]
  },
  {
    "id": "mig-k-context-window-mgmt",
    "kind": "knowledge",
    "title": "上下文窗口管理与滑动截断",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "长对话要主动管理记忆：保留系统规则与关键事实，截断要安全。",
    "acceptance": [],
    "practice": "给长对话设 Token 预算并验证截断后规则仍在",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo",
      "d7-k5"
    ]
  },
  {
    "id": "mig-k-gitleaks",
    "kind": "knowledge",
    "title": "Git 分支规范与密钥防泄漏门禁",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "分支隔离改动、提交前扫描密钥：把事故挡在 push 之前。",
    "acceptance": [],
    "practice": "故意提交一个假 Key，验证门禁能拦下",
    "related": [
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "mig-k-structured-logs",
    "kind": "knowledge",
    "title": "结构化日志、Trace ID 与可观测三支柱",
    "level": "进阶",
    "category": "工程化、质量与安全",
    "summary": "日志可检索、链路可串联、指标可告警，线上问题才定位得快。",
    "acceptance": [],
    "practice": "给核心接口加带 trace_id 的结构化日志并按 id 检索",
    "related": [
      "mig-k-gitleaks",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "mig-k-mock-llm",
    "kind": "knowledge",
    "title": "Mock 外部 LLM 的测试打桩",
    "level": "进阶",
    "category": "工程化、质量与安全",
    "summary": "CI 里用假模型替代真接口：零成本、确定性、不受限流与网络影响。",
    "acceptance": [],
    "practice": "为 AI 接口写 Mock 测试覆盖成功、限流、超时三场景",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "mig-k-cicd",
    "kind": "knowledge",
    "title": "CI/CD 流水线与镜像标签",
    "level": "常用",
    "category": "工程化、质量与安全",
    "summary": "提交自动跑检查、构建、打标签、发布，人工只做批准。",
    "acceptance": [],
    "practice": "给项目加一条流水线并故意提交失败测试看拦截",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "mig-k-linux-hardening",
    "kind": "knowledge",
    "title": "Linux 服务器加固与 SSH 密钥",
    "level": "进阶",
    "category": "部署、运维与成本",
    "summary": "自管服务器先关门：密钥登录、防火墙、最小暴露面。",
    "acceptance": [],
    "practice": "按清单加固一台测试机并验证密码登录已禁用",
    "related": [
      "mig-k-docker-multistage",
      "mig-k-docker-compose",
      "mig-k-nginx-sse",
      "d9-k2",
      "ops-k-nginx-caddy",
      "tpl-6",
      "mig-tr-sse-buffer",
      "sc-site"
    ]
  },
  {
    "id": "mig-k-docker-multistage",
    "kind": "knowledge",
    "title": "Docker 多阶段构建",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "构建阶段装工具、运行阶段只带产物，镜像小、攻击面小、启动快。",
    "acceptance": [],
    "practice": "把一个应用改多阶段构建并对比镜像体积",
    "related": [
      "mig-k-linux-hardening",
      "mig-k-docker-compose",
      "mig-k-nginx-sse",
      "d9-k2",
      "ops-k-nginx-caddy",
      "tpl-6",
      "mig-tr-sse-buffer",
      "sc-site"
    ]
  },
  {
    "id": "mig-k-docker-compose",
    "kind": "knowledge",
    "title": "Docker Compose 多容器编排",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "一条命令起全栈：应用、数据库、缓存、向量库各就各位。",
    "acceptance": [],
    "practice": "用 Compose 起应用+数据库，重启后验证数据还在",
    "related": [
      "mig-k-linux-hardening",
      "mig-k-docker-multistage",
      "mig-k-nginx-sse",
      "d9-k2",
      "ops-k-nginx-caddy",
      "tpl-6",
      "mig-tr-sse-buffer",
      "sc-site"
    ]
  },
  {
    "id": "mig-k-nginx-sse",
    "kind": "knowledge",
    "title": "Nginx 反向代理与 SSE 流式配置",
    "level": "进阶",
    "category": "部署、运维与成本",
    "summary": "Nginx 做统一入口与 HTTPS；流式接口要关缓冲否则打字机变整段。",
    "acceptance": [],
    "practice": "经 Nginx 访问流式接口，验证逐字到达与证书自动续期",
    "related": [
      "mig-k-linux-hardening",
      "mig-k-docker-multistage",
      "mig-k-docker-compose",
      "d9-k2",
      "ops-k-nginx-caddy",
      "tpl-6",
      "mig-tr-sse-buffer",
      "sc-site"
    ]
  },
  {
    "id": "mig-k-tpm-limit",
    "kind": "knowledge",
    "title": "TPM 限流与 Token 成本治理",
    "level": "进阶",
    "category": "部署、运维与成本",
    "summary": "AI 成本按 Token 走：同时管请求数、Token 速率与单用户额度。",
    "acceptance": [],
    "practice": "给 AI 接口加 TPM 与单用户限额并压测超限行为",
    "related": [
      "ops-k-users-firewall",
      "gh-k-token-economy",
      "ops-k-docker-prod",
      "mig-k-rpo-rto",
      "ops-k-server-selection",
      "ops-k-backup-drill",
      "ops-k-cost-ledger",
      "deep-tr-429-storm"
    ]
  },
  {
    "id": "mig-k-rpo-rto",
    "kind": "knowledge",
    "title": "灾难恢复：RPO / RTO 与备份演练",
    "level": "进阶",
    "category": "部署、运维与成本",
    "summary": "先定能丢多少、多久恢复，再选备份方案；没演练等于没备份。",
    "acceptance": [],
    "practice": "实际恢复一次备份到临时环境并计时",
    "related": [
      "ops-k-users-firewall",
      "mig-k-tpm-limit",
      "gh-k-token-economy",
      "ops-k-docker-prod",
      "ops-k-server-selection",
      "ops-k-backup-drill",
      "ops-k-cost-ledger",
      "deep-tr-429-storm"
    ]
  },
  {
    "id": "q-k-account-quota",
    "kind": "knowledge",
    "title": "账号、订阅与额度管理",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "AI 编程先管账号：谁开通、额度多少、何时续费、超额怎么办，产品才不会半夜停摆。",
    "acceptance": [],
    "practice": "列一张表：平台、账号主体、套餐、额度、到期日、告警是否开、备选方案",
    "related": []
  },
  {
    "id": "q-k-workflow-pr",
    "kind": "knowledge",
    "title": "AI 编程工作流：从需求到合并",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "一条可重复的流水线：澄清→规格→小步实现→自测→审 diff→提交→发布复盘。",
    "acceptance": [],
    "practice": "用这条流水线完成一个小功能，记录每步耗时与返工点",
    "related": []
  },
  {
    "id": "q-k-read-code",
    "kind": "knowledge",
    "title": "代码阅读：看懂 AI 写的代码",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "不用会写全部代码，但要能读懂结构：入口在哪、数据怎么流、权限在哪校验。",
    "acceptance": [],
    "practice": "挑一个 AI 生成的文件，标注入口、数据流与风险行，再让 AI 核对",
    "related": []
  },
  {
    "id": "q-k-devtools",
    "kind": "knowledge",
    "title": "浏览器开发者工具",
    "level": "必备",
    "category": "计算机与编程必备基础",
    "summary": "F12 打开的调试台：看元素、控制台报错、网络请求，是排错第一现场。",
    "acceptance": [],
    "practice": "打开你的页面，分别在 Console 与 Network 定位一个故意制造的错误",
    "related": []
  },
  {
    "id": "q-k-markdown",
    "kind": "knowledge",
    "title": "Markdown 与文档格式",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "用纯文本标记写结构化文档，规格、README、知识库都靠它，AI 也最爱读。",
    "acceptance": [],
    "practice": "把一份需求改写成带标题、清单、表格的 Markdown 并预览",
    "related": []
  },
  {
    "id": "q-k-exit-migration",
    "kind": "knowledge",
    "title": "工具退出与数据迁移",
    "level": "必备",
    "category": "AI 编程工具全景",
    "summary": "选工具先想退出：代码、数据、域名、用户能不能带走，决定你被锁多深。",
    "acceptance": [],
    "practice": "对你最核心的工具做一次导出演练并记录缺失项",
    "related": []
  },
  {
    "id": "q-k-selfhost-vs-cloud",
    "kind": "knowledge",
    "title": "开源自托管 vs 云服务",
    "level": "常用",
    "category": "AI 编程工具全景",
    "summary": "自托管省订阅费但自担运维，云服务省心但有锁定与账单；按阶段选。",
    "acceptance": [],
    "practice": "给一个候选工具算两种方案的年总成本（含你的工时）",
    "related": []
  },
  {
    "id": "q-k-prompt-versioning",
    "kind": "knowledge",
    "title": "提示词版本管理与回归",
    "level": "进阶",
    "category": "提示、上下文与规格工程",
    "summary": "提示词是代码：进版本库、标版本、改完跑样例集回归，别靠感觉调。",
    "acceptance": [],
    "practice": "把核心提示词存入仓库，建 10 条样例并记录当前得分",
    "related": []
  },
  {
    "id": "q-k-handoff-compression",
    "kind": "knowledge",
    "title": "长任务交接与上下文压缩",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "对话变长后主动压缩：保留目标、已完成、关键决策、待办与禁区，丢掉过程噪音。",
    "acceptance": [],
    "practice": "把当前长对话压成一页交接摘要，开新会话验证能继续",
    "related": []
  },
  {
    "id": "q-k-form-validation",
    "kind": "knowledge",
    "title": "表单、校验与文件输入",
    "level": "必备",
    "category": "前端与产品界面",
    "summary": "用户输入是产品入口也是攻击面：前端给体验、后端给安全，两层都要校验。",
    "acceptance": [],
    "practice": "为注册表单补齐字段级错误、重复提交防护与服务端校验",
    "related": []
  },
  {
    "id": "q-k-sql-basics",
    "kind": "knowledge",
    "title": "SQL 查询基础",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "看懂 SELECT/WHERE/JOIN/GROUP BY，查数据、排问题、审 AI 写的查询都用得上。",
    "acceptance": [],
    "practice": "用 SQL 查出最近 10 条订单并按状态计数，解释每句作用",
    "related": []
  },
  {
    "id": "q-k-thirdparty-api",
    "kind": "knowledge",
    "title": "第三方 API 对接流程",
    "level": "必备",
    "category": "后端、API 与数据库",
    "summary": "对接任何外部服务走同一套：读文档→沙箱→鉴权→回调→限流→监控。",
    "acceptance": [],
    "practice": "选一个公开 API，按清单完成沙箱对接并记录限流与计费",
    "related": []
  },
  {
    "id": "q-k-notifications",
    "kind": "knowledge",
    "title": "邮件、短信与通知",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "注册验证、支付通知、到期提醒靠通知触达；送达率与合规决定成败。",
    "acceptance": [],
    "practice": "给产品接一封验证邮件并检查垃圾箱与送达日志",
    "related": []
  },
  {
    "id": "q-k-token-billing",
    "kind": "knowledge",
    "title": "Token 计费实算",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "把一次调用拆成输入、输出、缓存与工具调用，算清单次与单用户成本再定价。",
    "acceptance": [],
    "practice": "记录你产品 20 次真实调用的 Token 与费用，算单用户月成本",
    "related": []
  },
  {
    "id": "q-k-content-moderation",
    "kind": "knowledge",
    "title": "内容审核与敏感信息处理",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "用户输入与 AI 输出都要过审：违规内容、个人信息、越权指令三道关。",
    "acceptance": [],
    "practice": "列出你的产品收集的个人信息及每项的必要性与存放位置",
    "related": []
  },
  {
    "id": "q-k-voice-ocr",
    "kind": "knowledge",
    "title": "语音与 OCR 产品接入",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "语音识别/合成、图片文字识别是成熟能力，难点在延迟、准确率与成本。",
    "acceptance": [],
    "practice": "用真实噪音录音与模糊图片各测 10 例并统计准确率",
    "related": []
  },
  {
    "id": "q-k-refactor-legacy",
    "kind": "knowledge",
    "title": "重构与接手遗留项目",
    "level": "常用",
    "category": "工程化、质量与安全",
    "summary": "先摸清现状与测试网，再小步重构；AI 帮忙读代码，人定边界。",
    "acceptance": [],
    "practice": "为一个旧项目写一页现状地图并完成一处小重构",
    "related": []
  },
  {
    "id": "q-k-license-copyright",
    "kind": "knowledge",
    "title": "开源许可证与版权",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "用开源代码、字体、图片、模型都要看授权；免费下载不等于可商用。",
    "acceptance": [],
    "practice": "盘点项目里代码、字体、图片、模型的授权并记录",
    "related": []
  },
  {
    "id": "q-k-data-portability",
    "kind": "knowledge",
    "title": "数据导入导出与迁移演练",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "用户数据能进能出是信任与合规底线，也是换工具的保险。",
    "acceptance": [],
    "practice": "把你的数据完整导出并导入到临时环境验证可用",
    "related": []
  },
  {
    "id": "q-k-privacy-terms",
    "kind": "knowledge",
    "title": "隐私政策、用户协议与 AI 标识",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "收集数据、收费服务、AI 生成内容都要有明文规则，保护用户也保护自己。",
    "acceptance": [],
    "practice": "对照你的数据清单逐项核对隐私政策是否覆盖",
    "related": []
  },
  {
    "id": "q-k-refund-reconciliation",
    "kind": "knowledge",
    "title": "退款、对账与发票流程",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "收钱只是半程：退款、对账、发票、税务记录决定经营是否可持续。",
    "acceptance": [],
    "practice": "模拟一笔订单从支付、权益、退款到对账的完整记录",
    "related": []
  },
  {
    "id": "q-k-community",
    "kind": "knowledge",
    "title": "社群与私域运营",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "把公域流量沉淀到可触达的社群/邮件，用价值与节奏留住人。",
    "acceptance": [],
    "practice": "为你的产品设计入群理由与一周运营节奏并执行",
    "related": []
  },
  {
    "id": "q-k-support-helpcenter",
    "kind": "knowledge",
    "title": "客服工单与自助帮助中心",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "高频问题做成自助文档，人工只处理例外；响应时限与口径要统一。",
    "acceptance": [],
    "practice": "把最近 10 条咨询分类，最高频的做成帮助文档",
    "related": []
  },
  {
    "id": "q-k-pwa",
    "kind": "knowledge",
    "title": "PWA 渐进式 Web 应用",
    "level": "常用",
    "category": "产品形态与多端",
    "summary": "让网页可安装到桌面、离线可用、发推送，介于网站与 App 之间。",
    "acceptance": [],
    "practice": "给你的网站加可安装清单并测试离线打开与更新",
    "related": []
  },
  {
    "id": "q-k-judge-tutorials",
    "kind": "knowledge",
    "title": "如何判断 AI 教程与案例可信度",
    "level": "必备",
    "category": "资源、案例与排错百科",
    "summary": "教程与收入案例先验货：来源、日期、证据、利益关系四查。",
    "acceptance": [],
    "practice": "拿一篇教程按四查打分并复现其中关键一步",
    "related": []
  },
  {
    "id": "q-k-official-resources",
    "kind": "knowledge",
    "title": "官方资源与社区求助路径",
    "level": "常用",
    "category": "资源、案例与排错百科",
    "summary": "求助顺序：官方文档→更新日志→社区搜索→提好问题，效率差十倍。",
    "acceptance": [],
    "practice": "为你的核心工具建资源清单并按模板提一个好问题",
    "related": []
  },
  {
    "id": "q-k-personal-handbook",
    "kind": "knowledge",
    "title": "自己的排错手册与知识沉淀",
    "level": "常用",
    "category": "资源、案例与排错百科",
    "summary": "每次踩坑写一页：症状、根因、修复、预防；这是你独有的资产。",
    "acceptance": [],
    "practice": "把最近一个坑按四段式写进你的手册并打标签",
    "related": []
  },
  {
    "id": "tool-3",
    "kind": "tool",
    "title": "Lovable",
    "level": "常用",
    "category": "零代码建站",
    "summary": "海外 AI 建站工具，对话生成全栈应用，可导出代码。",
    "acceptance": [],
    "practice": "生成 MVP 并导出代码到仓库",
    "related": []
  },
  {
    "id": "tool-4",
    "kind": "tool",
    "title": "Bolt / v0",
    "level": "常用",
    "category": "零代码建站",
    "summary": "Bolt 偏全栈生成，v0 偏界面组件生成，常与代码工作流配合。",
    "acceptance": [],
    "practice": "用它出一个界面原型并接入真实数据一处",
    "related": []
  },
  {
    "id": "tool-6",
    "kind": "tool",
    "title": "Grok Build（原 Cursor）",
    "level": "常用",
    "category": "AI 编辑器",
    "summary": "Cursor 已并入 SpaceX 并于 2026-11-30 更名为 Grok Build（官网实读）；定价向 Grok 倾斜，第三方模型按 token 计量。国际主流路径代表，旧名 Cursor 只作别名检索。",
    "acceptance": [],
    "practice": "跨两个文件完成小功能并审 diff",
    "related": []
  },
  {
    "id": "tool-7",
    "kind": "tool",
    "title": "TRAE（字节）",
    "level": "必备",
    "category": "AI 编辑器",
    "summary": "字节 AI 编辑器，国内首选梯队：国内版直连、免费每月 500 积分（新用户注册另赠 1,000 积分），国际版按美元订阅档位（Pro $20 / Pro+ $60 / Ultra $200）且账号/积分不互通。",
    "acceptance": [],
    "practice": "用中文需求完成一次多文件改动",
    "related": []
  },
  {
    "id": "tool-8",
    "kind": "tool",
    "title": "WorkBuddy Code（原 CodeBuddy）",
    "level": "常用",
    "category": "AI 编辑器",
    "summary": "腾讯云生态 AI 编程工具（CodeBuddy 与 WorkBuddy 双品牌并行露出）：插件/IDE/CLI 三端，接 CloudBase 部署，国内直连路径代表之一。",
    "acceptance": [],
    "practice": "接一个国内云服务完成小功能",
    "related": []
  },
  {
    "id": "tool-9",
    "kind": "tool",
    "title": "VS Code + Copilot",
    "level": "常用",
    "category": "AI 编辑器",
    "summary": "VS Code + Copilot：2026-06-01 转 AI Credits 计费（1 credit=$0.01），Pro $10 含 1,500 / Pro+ $39 含 7,000 / Max $100 含 20,000 credits；付费补全不限量、超额按 credits 计费。",
    "acceptance": [],
    "practice": "装好 AI 插件完成补全与对话改代码",
    "related": []
  },
  {
    "id": "tool-10",
    "kind": "tool",
    "title": "Codex（OpenAI）",
    "level": "常用",
    "category": "CLI 智能体",
    "summary": "终端/云端编程智能体，读项目、改文件、跑任务。",
    "acceptance": [],
    "practice": "让它先出计划批准后执行小任务",
    "related": []
  },
  {
    "id": "tool-11",
    "kind": "tool",
    "title": "Claude Code",
    "level": "常用",
    "category": "CLI 智能体",
    "summary": "Anthropic 的 CLI 智能体，工程任务与长上下文见长。",
    "acceptance": [],
    "practice": "在真实仓库完成一次排错任务",
    "related": []
  },
  {
    "id": "tool-13",
    "kind": "tool",
    "title": "OpenCode（开源 BYOK）",
    "level": "常用",
    "category": "CLI 智能体",
    "summary": "开源 CLI 智能体（MIT），可切换多家模型（含国内模型 API），是开源 BYOK 路径主力：工具免费，模型费用自理。",
    "acceptance": [],
    "practice": "接一个国内模型 API 完成任务",
    "related": []
  },
  {
    "id": "tool-14",
    "kind": "tool",
    "title": "通用大模型聊天（ChatGPT/Claude/Gemini 等）",
    "level": "必备",
    "category": "模型与聊天",
    "summary": "问答、写作、分析、代码解释的日常入口。",
    "acceptance": [],
    "practice": "用五件套提示词解决一个真实问题并核对事实",
    "related": []
  },
  {
    "id": "tool-15",
    "kind": "tool",
    "title": "国内大模型（DeepSeek/通义/豆包/Kimi 等）",
    "level": "必备",
    "category": "模型与聊天",
    "summary": "面向中文与国内直连场景的一批模型与产品，能力与价格各家不同需实测。",
    "acceptance": [],
    "practice": "同一任务对比两家国内模型质量与成本",
    "related": []
  },
  {
    "id": "tool-16",
    "kind": "tool",
    "title": "模型 API（按量调用）",
    "level": "常用",
    "category": "模型与聊天",
    "summary": "把模型能力装进自己产品，按 Token 计费。",
    "acceptance": [],
    "practice": "调通一次 API 并记录 Token 与费用",
    "related": []
  },
  {
    "id": "tool-17",
    "kind": "tool",
    "title": "Figma + AI 功能",
    "level": "常用",
    "category": "设计原型",
    "summary": "常用 UI 设计与原型工具之一，AI 辅助生成与改稿。",
    "acceptance": [],
    "practice": "做一页高保真原型并导出切图/代码参考",
    "related": []
  },
  {
    "id": "tool-19",
    "kind": "tool",
    "title": "组件库（shadcn/ui、Ant Design 等）",
    "level": "常用",
    "category": "设计原型",
    "summary": "成熟 UI 组件集合，界面一致性与速度兼得。",
    "acceptance": [],
    "practice": "用组件库搭一个表单页并统一主题",
    "related": []
  },
  {
    "id": "tool-20",
    "kind": "tool",
    "title": "Supabase",
    "level": "常用",
    "category": "BaaS 后端",
    "summary": "开源 BaaS：Postgres 数据库、登录、存储、实时订阅。",
    "acceptance": [],
    "practice": "做带登录的小应用并测越权",
    "related": []
  },
  {
    "id": "tool-21",
    "kind": "tool",
    "title": "CloudBase（腾讯云开发）",
    "level": "常用",
    "category": "BaaS 后端",
    "summary": "腾讯云 BaaS：数据库、云函数、存储、托管，贴合微信生态。",
    "acceptance": [],
    "practice": "做小程序后端接口并真机联调",
    "related": []
  },
  {
    "id": "tool-23",
    "kind": "tool",
    "title": "静态托管与边缘部署（Vercel/Netlify/Cloudflare Workers 等）",
    "level": "必备",
    "category": "部署域名",
    "summary": "推代码即上线，自带 HTTPS 与 CDN，是静态站的常用选择。",
    "acceptance": [],
    "practice": "推代码自动上线并绑自有域名",
    "related": []
  },
  {
    "id": "tool-24",
    "kind": "tool",
    "title": "云服务器（阿里云/腾讯云等）",
    "level": "常用",
    "category": "部署域名",
    "summary": "自己掌控的服务器，装什么跑什么，运维自理。",
    "acceptance": [],
    "practice": "部署一个后端服务并配防火墙备份",
    "related": []
  },
  {
    "id": "tool-25",
    "kind": "tool",
    "title": "域名注册与 DNS",
    "level": "必备",
    "category": "部署域名",
    "summary": "买域名、做解析、绑 HTTPS，产品有自己的门牌号。",
    "acceptance": [],
    "practice": "注册域名、解析、绑 HTTPS 全流程",
    "related": []
  },
  {
    "id": "tool-26",
    "kind": "tool",
    "title": "微信支付 / 支付宝（商户）",
    "level": "常用",
    "category": "支付商业",
    "summary": "国内常用收款通道，需商户主体与资质审核。",
    "acceptance": [],
    "practice": "沙箱/测试走通支付与退款",
    "related": []
  },
  {
    "id": "tool-27",
    "kind": "tool",
    "title": "Stripe",
    "level": "常用",
    "category": "支付商业",
    "summary": "出海常用收款选项之一，支持订阅、一次性与全球卡组织（覆盖以官网为准）。",
    "acceptance": [],
    "practice": "测试模式走通订阅与回调",
    "related": []
  },
  {
    "id": "tool-28",
    "kind": "tool",
    "title": "Paddle / Creem / Waffo Pancake 等 MoR",
    "level": "常用",
    "category": "支付商业",
    "summary": "记录商户（MoR）代收代缴多国间接税：Paddle 5%+$0.50、Creem 基础 3.9%+$0.40（注意按含税金额计提，分账/联盟/挽回另有 +2%/+2%/+5% 附加费）、Waffo Pancake 参考约 3.9%+$0.50。",
    "acceptance": [],
    "practice": "对比直连与 MoR 的抽成与结算",
    "related": []
  },
  {
    "id": "tool-30",
    "kind": "tool",
    "title": "搜索引擎站长工具（Search Console/百度搜索资源平台）",
    "level": "必备",
    "category": "获客数据",
    "summary": "看收录、关键词、点击，SEO 的仪表盘。",
    "acceptance": [],
    "practice": "验证站点并提交站点地图",
    "related": []
  },
  {
    "id": "tool-31",
    "kind": "tool",
    "title": "网站分析（GA/百度统计/Umami 等）",
    "level": "必备",
    "category": "获客数据",
    "summary": "看访问、来源、转化漏斗，指导迭代。",
    "acceptance": [],
    "practice": "埋核心转化事件并看漏斗",
    "related": []
  },
  {
    "id": "tool-32",
    "kind": "tool",
    "title": "内容渠道（小红书/公众号/即刻/X/Reddit/Product Hunt）",
    "level": "常用",
    "category": "获客数据",
    "summary": "按用户所在社区分发内容与发布产品。",
    "acceptance": [],
    "practice": "选一个渠道连续产出两周记录转化",
    "related": []
  },
  {
    "id": "tool-33",
    "kind": "tool",
    "title": "MCP 2026（无状态版）",
    "level": "必备",
    "category": "自动化扩展",
    "summary": "连接外部工具与数据的标准协议，2026-07-28 无状态版：删握手/会话、server/discover、每请求 _meta。旧版教程加版本注脚，来源审查与最小权限必备。",
    "acceptance": [],
    "practice": "接一个只读 MCP 并验证权限边界",
    "related": []
  },
  {
    "id": "tool-39",
    "kind": "tool",
    "title": "错误监控（Sentry 等）",
    "level": "常用",
    "category": "获客数据",
    "summary": "线上报错自动收集、告警、定位到代码行。",
    "acceptance": [],
    "practice": "故意抛错验证告警与定位",
    "related": []
  },
  {
    "id": "tool-41",
    "kind": "tool",
    "title": "文档与知识管理（飞书文档 / Notion / Obsidian）",
    "level": "常用",
    "category": "设计原型",
    "summary": "沉淀规格、复盘、素材，是 AI 的外置记忆与团队协作面。",
    "acceptance": [],
    "practice": "建规格与复盘文档库并导出备份",
    "related": []
  },
  {
    "id": "tool-43",
    "kind": "tool",
    "title": "Cloudflare（Workers / DNS / CDN / 防护）",
    "level": "常用",
    "category": "部署域名",
    "summary": "域名解析、全球 CDN、免费 HTTPS 与基础防刷一体。",
    "acceptance": [],
    "practice": "配 DNS、HTTPS 与缓存规则并验证更新",
    "related": []
  },
  {
    "id": "mig-tool-fastapi",
    "kind": "tool",
    "title": "FastAPI（Python）",
    "level": "常用",
    "category": "开发框架与基础设施",
    "summary": "异步高性能 API 框架，Schema 校验与自动文档友好。",
    "acceptance": [],
    "practice": "写一个带 Schema 校验的接口",
    "related": [
      "deep-k-fastapi-sse",
      "mig-k-backend-layers",
      "mig-k-schema-errors",
      "deep-k-jwt-auth",
      "mig-k-task-queue",
      "mig-k-tenant-isolation",
      "mig-tpl-ai-review",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-tool-nextjs",
    "kind": "tool",
    "title": "Next.js（React 框架）",
    "level": "常用",
    "category": "开发框架与基础设施",
    "summary": "React 全栈框架，路由、渲染与 API 一体。",
    "acceptance": [],
    "practice": "做一个带 SEO 的产品页并部署",
    "related": [
      "mig-k-react-hooks",
      "mig-k-ts-types",
      "mig-k-chat-state-machine",
      "mig-k-vite-env",
      "mig-tr-long-chat-lag",
      "mig-k-nginx-sse",
      "mig-tr-frontend-key",
      "mig-sc-state-machine"
    ]
  },
  {
    "id": "mig-tool-ghactions",
    "kind": "tool",
    "title": "GitHub Actions CI/CD",
    "level": "常用",
    "category": "自动化扩展",
    "summary": "提交自动跑测试、构建与发布流水线。",
    "acceptance": [],
    "practice": "提交触发测试流水线并故意失败一次",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "mig-tool-gitleaks",
    "kind": "tool",
    "title": "Gitleaks 密钥扫描",
    "level": "常用",
    "category": "自动化扩展",
    "summary": "提交前与仓库层扫描泄漏的 Key 与密码。",
    "acceptance": [],
    "practice": "故意提交假 Key 验证拦截",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict"
    ]
  },
  {
    "id": "q-tool-object-storage",
    "kind": "tool",
    "title": "对象存储（S3 / R2 / OSS / COS 等）",
    "level": "常用",
    "category": "部署域名",
    "summary": "存图片、附件、备份文件的云仓库，配 CDN 分发。",
    "acceptance": [],
    "practice": "上传一张图、设私有、用限时链接下载验证",
    "related": []
  },
  {
    "id": "q-tool-email",
    "kind": "tool",
    "title": "邮件发送服务（Resend / SES / 云邮件等）",
    "level": "常用",
    "category": "自动化扩展",
    "summary": "发验证、收据、通知等事务邮件，管送达与退信。",
    "acceptance": [],
    "practice": "配好域名认证发一封验证邮件并查送达日志",
    "related": []
  },
  {
    "id": "q-tool-spreadsheet-db",
    "kind": "tool",
    "title": "表格数据库（飞书多维表格 / Airtable 等）",
    "level": "常用",
    "category": "BaaS 后端",
    "summary": "用表格当轻量数据库与运营后台，非技术也能维护数据。",
    "acceptance": [],
    "practice": "用表格存 20 条运营数据并通过 API 读到网页",
    "related": []
  },
  {
    "id": "concept-2",
    "kind": "concept",
    "title": "Token",
    "level": "必备",
    "category": "概念百科",
    "summary": "模型处理文本的最小单位，也是计费单位；中文约一字到几字一个。",
    "acceptance": [],
    "practice": "记录一次调用 Token 与费用",
    "related": []
  },
  {
    "id": "concept-25",
    "kind": "concept",
    "title": "幂等",
    "level": "进阶",
    "category": "概念百科",
    "summary": "同一操作重复执行，结果与执行一次相同。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo"
    ]
  },
  {
    "id": "concept-26",
    "kind": "concept",
    "title": "CORS",
    "level": "常用",
    "category": "概念百科",
    "summary": "浏览器跨域安全策略，限制网页调用其他域名接口。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-css-layout",
      "mig-k-http-codes",
      "d7-k2",
      "mig-k-sse-ws",
      "d5-k1",
      "mig-k-browser-storage",
      "mig-k-nginx-sse",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "concept-30",
    "kind": "concept",
    "title": "备案（ICP）",
    "level": "常用",
    "category": "概念百科",
    "summary": "国内服务器上线网站需向工信部备案登记。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "concept-34",
    "kind": "concept",
    "title": "Webhook",
    "level": "常用",
    "category": "概念百科",
    "summary": "事件发生时对方服务器主动回调你的接口通知结果。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "concept-35",
    "kind": "concept",
    "title": "OAuth / 第三方登录",
    "level": "常用",
    "category": "概念百科",
    "summary": "用微信/Google 等账号授权登录，不用自建密码体系。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "concept-36",
    "kind": "concept",
    "title": "CDN / 缓存",
    "level": "常用",
    "category": "概念百科",
    "summary": "把内容复制到离用户近的节点，并复用已算好的结果。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "q-c-quota",
    "kind": "concept",
    "title": "订阅额度与用量上限",
    "level": "必备",
    "category": "概念百科",
    "summary": "套餐内可用的次数/Token/速率边界，超限会降速、停服或加收。",
    "acceptance": [],
    "practice": "查你核心工具的额度与告警设置并截图记录",
    "related": []
  },
  {
    "id": "q-c-prompt-injection",
    "kind": "concept",
    "title": "提示注入",
    "level": "必备",
    "category": "概念百科",
    "summary": "外部内容里藏指令，诱导 AI 违背原设定越权或泄密。",
    "acceptance": [],
    "practice": "用一句话诱导你的 AI 泄露设定并检查防线",
    "related": []
  },
  {
    "id": "sc-site",
    "kind": "scenario",
    "title": "做个人网站",
    "level": "必备",
    "category": "场景方案",
    "summary": "展示你是谁、做过什么、怎么联系你，是所有产品的信任地基。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-linux-hardening",
      "mig-k-docker-multistage",
      "mig-k-docker-compose",
      "mig-k-nginx-sse",
      "d9-k2",
      "ops-k-nginx-caddy",
      "tpl-6",
      "mig-tr-sse-buffer"
    ]
  },
  {
    "id": "sc-aitool",
    "kind": "scenario",
    "title": "做 AI 小工具",
    "level": "必备",
    "category": "场景方案",
    "summary": "一个输入、一个 AI 处理、一个结果——最小的 AI 产品形态。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-react-hooks",
      "mig-k-ts-types",
      "mig-k-chat-state-machine",
      "mig-k-vite-env",
      "mig-tr-long-chat-lag",
      "mig-tool-nextjs",
      "mig-k-nginx-sse",
      "mig-tr-frontend-key"
    ]
  },
  {
    "id": "sc-paid",
    "kind": "scenario",
    "title": "做付费产品（测试/报告/工具）",
    "level": "常用",
    "category": "场景方案",
    "summary": "在 AI 工具上加账号、支付、权益，做成能收钱的最小闭环。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "sc-kb",
    "kind": "scenario",
    "title": "做知识库问答",
    "level": "常用",
    "category": "场景方案",
    "summary": "把你的文档变成能问答、带引用的 AI 助手（RAG）。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-pg-vs-mysql",
      "d6-k2",
      "mig-k-orm-migration",
      "d6-k6",
      "mig-k-pgvector",
      "ops-k-db-ops",
      "deep-c-acid",
      "ops-k-backup-drill"
    ]
  },
  {
    "id": "sc-freelance",
    "kind": "scenario",
    "title": "接单赚钱",
    "level": "常用",
    "category": "场景方案",
    "summary": "用 AI 编程能力交付网站/工具/自动化，换现金流与案例。",
    "acceptance": [],
    "practice": "",
    "related": [
      "deep-k-tool-capabilities",
      "d3-k1",
      "d1-k4",
      "mig-tool-fastapi",
      "mig-tool-nextjs",
      "d11-k4",
      "deep-c-repo-wiki",
      "deep-c-worktree"
    ]
  },
  {
    "id": "sc-global",
    "kind": "scenario",
    "title": "出海做产品",
    "level": "进阶",
    "category": "场景方案",
    "summary": "面向海外用户：英文产品、海外收款、全球渠道。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "sc-cost",
    "kind": "scenario",
    "title": "成本失控 / 被刷额度",
    "level": "必备",
    "category": "场景方案",
    "summary": "AI 账单暴涨时先止血：限额、限流、查泄露、降级。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo"
    ]
  },
  {
    "id": "sc-auto",
    "kind": "scenario",
    "title": "做自动化工作流 / 内部工具",
    "level": "常用",
    "category": "场景方案",
    "summary": "把重复的采集、整理、通知、报表交给工作流，省下每天的时间。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "sc-content",
    "kind": "scenario",
    "title": "做内容型产品（自媒体+工具）",
    "level": "常用",
    "category": "场景方案",
    "summary": "内容获客、工具承接、产品变现，是一人公司最稳的组合拳。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "mig-sc-spec-guardrail",
    "kind": "scenario",
    "title": "互动练习：Spec 与护栏演练",
    "level": "必备",
    "category": "场景方案",
    "summary": "同一需求分别用无约束描述与结构化规格驱动 AI，对比返工与越权风险（教学模拟）。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions"
    ]
  },
  {
    "id": "mig-sc-agent-react",
    "kind": "scenario",
    "title": "互动练习：Agent ReAct 与人工审查",
    "level": "进阶",
    "category": "场景方案",
    "summary": "观察 Agent 思考→调工具→观察→再思考的循环，在敏感工具前设人工审查（教学模拟，不真发信）。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo"
    ]
  },
  {
    "id": "mig-sc-rag-isolation",
    "kind": "scenario",
    "title": "互动练习：RAG 租户隔离演练",
    "level": "必备",
    "category": "场景方案",
    "summary": "亲手验证先权限过滤再向量检索，与全库检索再判断的泄漏差别（教学模拟数据）。",
    "acceptance": [],
    "practice": "",
    "related": [
      "d6-k4",
      "mig-k-doc-parse",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "mig-k-hybrid-search",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation"
    ]
  },
  {
    "id": "mig-sc-state-machine",
    "kind": "scenario",
    "title": "互动练习：AI 对话状态机演练",
    "level": "常用",
    "category": "场景方案",
    "summary": "模拟正常流式、主动取消、429 限流、500 错误，验证界面状态不打架。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-css-layout",
      "mig-k-http-codes",
      "d7-k2",
      "mig-k-sse-ws",
      "d5-k1",
      "mig-k-browser-storage",
      "concept-26",
      "mig-k-nginx-sse"
    ]
  },
  {
    "id": "tpl-1",
    "kind": "template",
    "title": "需求规格模板（SPEC）",
    "level": "必备",
    "category": "模板清单",
    "summary": "动手前把需求写成可验收的合同，喂给 AI 或外包都适用。",
    "acceptance": [],
    "practice": "为一个小功能填满模板再喂给 AI",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing"
    ]
  },
  {
    "id": "tpl-3",
    "kind": "template",
    "title": "AGENTS.md 项目记忆模板（短地图）",
    "level": "必备",
    "category": "模板清单",
    "summary": "放在项目根目录，让智能体每次都知道规则与禁区。",
    "acceptance": [],
    "practice": "逐行删减测试：删掉 AI 会犯错才保留",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing"
    ]
  },
  {
    "id": "tpl-6",
    "kind": "template",
    "title": "上线检查清单",
    "level": "必备",
    "category": "模板清单",
    "summary": "发布前逐项确认，AI 写的代码尤其要查。",
    "acceptance": [],
    "practice": "发布前逐项打勾并留记录",
    "related": [
      "mig-k-linux-hardening",
      "mig-k-docker-multistage",
      "mig-k-docker-compose",
      "mig-k-nginx-sse",
      "d9-k2",
      "ops-k-nginx-caddy",
      "mig-tr-sse-buffer",
      "sc-site"
    ]
  },
  {
    "id": "tpl-7",
    "kind": "template",
    "title": "安全体检清单",
    "level": "必备",
    "category": "模板清单",
    "summary": "季度自查，堵住最常见的五大死法。",
    "acceptance": [],
    "practice": "季度执行并记录修复项",
    "related": []
  },
  {
    "id": "mig-tpl-ai-review",
    "kind": "template",
    "title": "AI 代码审查清单（五查）",
    "level": "必备",
    "category": "模板清单",
    "summary": "合并 AI 改动前逐项过：密钥、越权、注入、超时、幂等。",
    "acceptance": [],
    "practice": "用五查过最近一次 AI 改动",
    "related": [
      "deep-k-fastapi-sse",
      "mig-k-backend-layers",
      "mig-k-schema-errors",
      "deep-k-jwt-auth",
      "mig-k-task-queue",
      "mig-tool-fastapi",
      "mig-k-tenant-isolation",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "mig-tpl-rag-isolation",
    "kind": "template",
    "title": "RAG 租户隔离验收清单",
    "level": "必备",
    "category": "模板清单",
    "summary": "上线知识库前证明查不到别人的文档。",
    "acceptance": [],
    "practice": "双租户交叉查询实测",
    "related": [
      "d6-k4",
      "mig-k-doc-parse",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "mig-k-hybrid-search",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tr-rag-leak"
    ]
  },
  {
    "id": "q-tpl-api-integration",
    "kind": "template",
    "title": "第三方 API 对接检查清单",
    "level": "必备",
    "category": "模板清单",
    "summary": "对接外部服务前逐项确认，沙箱到生产不翻车。",
    "acceptance": [],
    "practice": "先沙箱后生产，生产 Key 与测试 Key 分离",
    "related": []
  },
  {
    "id": "tr-3",
    "kind": "trouble",
    "title": "部署后白屏 / 404",
    "level": "必备",
    "category": "排错手册",
    "summary": "本地正常，上线后白屏或刷新子页面 404。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "tr-4",
    "kind": "trouble",
    "title": "环境变量不生效",
    "level": "必备",
    "category": "排错手册",
    "summary": "按文档配了.env，程序仍读不到或走默认模式。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "tr-5",
    "kind": "trouble",
    "title": "依赖安装失败 / 版本冲突",
    "level": "常用",
    "category": "排错手册",
    "summary": "npm/pip 安装报错，或装完跑不起来。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "tr-6",
    "kind": "trouble",
    "title": "支付回调收不到 / 重复发货",
    "level": "常用",
    "category": "排错手册",
    "summary": "用户付了钱没权益，或同一订单发了两次货。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "tr-7",
    "kind": "trouble",
    "title": "AI 改坏代码越改越乱",
    "level": "必备",
    "category": "排错手册",
    "summary": "让 AI 修一个 bug，引出一串新问题，项目失控。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "tr-10",
    "kind": "trouble",
    "title": "登录后越权看到别人数据",
    "level": "必备",
    "category": "排错手册",
    "summary": "普通用户能看到/改到他人或管理员数据。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "tr-12",
    "kind": "trouble",
    "title": "数据库连接失败",
    "level": "常用",
    "category": "排错手册",
    "summary": "应用报连不上数据库，本地好好的线上不行。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "tr-13",
    "kind": "trouble",
    "title": "构建失败（Build Failed）",
    "level": "常用",
    "category": "排错手册",
    "summary": "本地能跑，部署平台构建报错或类型检查不过。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "mig-tr-sse-buffer",
    "kind": "trouble",
    "title": "SSE 流式被代理缓冲卡住",
    "level": "常用",
    "category": "排错手册",
    "summary": "本地逐字输出，上线后攒成整段才出现。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-css-layout",
      "mig-k-http-codes",
      "d7-k2",
      "mig-k-sse-ws",
      "d5-k1",
      "mig-k-browser-storage",
      "concept-26",
      "mig-k-nginx-sse"
    ]
  },
  {
    "id": "mig-tr-rag-leak",
    "kind": "trouble",
    "title": "向量检索查到别人文档",
    "level": "必备",
    "category": "排错手册",
    "summary": "知识库答出了不属于当前用户/租户的内容。",
    "acceptance": [],
    "practice": "",
    "related": [
      "d6-k4",
      "mig-k-doc-parse",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "mig-k-hybrid-search",
      "d7-k4",
      "gh-tool-promptfoo",
      "mig-tpl-rag-isolation"
    ]
  },
  {
    "id": "mig-tr-key-pushed",
    "kind": "trouble",
    "title": "Key 已推送到 GitHub",
    "level": "必备",
    "category": "排错手册",
    "summary": "真实 API Key/密码进了公开或共享仓库。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions"
    ]
  },
  {
    "id": "mig-tr-frontend-key",
    "kind": "trouble",
    "title": "前端环境变量泄露 Key",
    "level": "必备",
    "category": "排错手册",
    "summary": "模型 Key 出现在浏览器代码或构建产物里。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-react-hooks",
      "mig-k-ts-types",
      "mig-k-chat-state-machine",
      "mig-k-vite-env",
      "mig-tr-long-chat-lag",
      "mig-tool-nextjs",
      "mig-k-nginx-sse",
      "mig-sc-state-machine"
    ]
  },
  {
    "id": "mig-tr-long-chat-lag",
    "kind": "trouble",
    "title": "长对话页面卡顿",
    "level": "常用",
    "category": "排错手册",
    "summary": "消息越多页面越卡，滚动与输入都迟滞。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-react-hooks",
      "mig-k-ts-types",
      "mig-k-chat-state-machine",
      "mig-k-vite-env",
      "mig-tool-nextjs",
      "mig-k-nginx-sse",
      "mig-tr-frontend-key",
      "mig-sc-state-machine"
    ]
  },
  {
    "id": "q-tr-email-spam",
    "kind": "trouble",
    "title": "邮件进垃圾箱 / 收不到验证码",
    "level": "常用",
    "category": "排错手册",
    "summary": "验证与通知邮件被判垃圾或根本收不到，用户卡在注册。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "q-tr-upload-image",
    "kind": "trouble",
    "title": "文件上传失败 / 图片不显示",
    "level": "常用",
    "category": "排错手册",
    "summary": "上传报错、图片裂图或只有自己能看。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "q-tr-subscription-expired",
    "kind": "trouble",
    "title": "订阅到期 / 额度耗尽产品停摆",
    "level": "必备",
    "category": "排错手册",
    "summary": "工具或模型额度到期，用户突然用不了且无提示。",
    "acceptance": [],
    "practice": "",
    "related": []
  },
  {
    "id": "sys-overview",
    "kind": "knowledge",
    "title": "开发环境全景：开工前要准备的五样东西",
    "level": "必备",
    "category": "开发环境与应用架构 · 系统要求",
    "summary": "一台够用的电脑、稳定的网络、几个账号、一套装好的开发环境、一个能跑起来的项目——五样齐了才算能开工。",
    "acceptance": [],
    "practice": "对照本专题 6 节，给自己打勾：哪样还没准备，就先补哪样，不要跳步。",
    "related": [
      "sys-req-computer",
      "sys-env-verify",
      "sys-setup-checklist",
      "d2-k2",
      "q-k-account-quota"
    ]
  },
  {
    "id": "sys-req-computer",
    "kind": "knowledge",
    "title": "电脑与操作系统要求：Win / macOS / Linux 怎么选",
    "level": "必备",
    "category": "开发环境与应用架构 · 系统要求",
    "summary": "三系统都能做 AI 编程；选你已有的、还在官方支持期内的系统，把内存和磁盘先补够。",
    "acceptance": [],
    "practice": "查你的系统版本、内存、可用磁盘，对照上面三档判断：现在够做哪类产品、哪样最该先升级。",
    "related": [
      "sys-overview",
      "sys-req-network-account",
      "sys-env-node-python-git",
      "d2-k1"
    ]
  },
  {
    "id": "sys-req-network-account",
    "kind": "knowledge",
    "title": "浏览器、网络与账号要求（含国内可用性）",
    "level": "必备",
    "category": "开发环境与应用架构 · 系统要求",
    "summary": "浏览器是你的调试台，网络决定工具能不能连上，账号与额度决定产品会不会半夜停摆。",
    "acceptance": [],
    "practice": "列你的账号表：平台、主体、套餐/额度、到期日、告警是否开、国内能否直连、备选方案。",
    "related": [
      "q-k-account-quota",
      "d3-k1",
      "sys-env-editor-agent",
      "d2-k5"
    ]
  },
  {
    "id": "sys-env-terminal",
    "kind": "knowledge",
    "title": "终端环境：先学会在哪敲命令、命令在哪执行",
    "level": "必备",
    "category": "开发环境与应用架构 · 环境配置",
    "summary": "终端是你和智能体共同的工作台：知道当前目录、会看输出、看不懂的命令先问清再回车。",
    "acceptance": [],
    "practice": "在终端走到你的项目根目录，依次敲 pwd、ls，指出 package.json 和 src 在哪。",
    "related": [
      "d2-k2",
      "d2-k1",
      "mig-k-process-port",
      "sys-env-verify"
    ]
  },
  {
    "id": "sys-env-node-python-git",
    "kind": "knowledge",
    "title": "Node / Python / Git 安装与版本管理",
    "level": "必备",
    "category": "开发环境与应用架构 · 环境配置",
    "summary": "Web/AI 开发三件套：Node 跑前端与工具链，Python 做 AI 与脚本，Git 做存档；都用版本管理器装，别写死系统版本。",
    "acceptance": [],
    "practice": "用版本管理器装好 Node LTS 与 Python，敲验证命令（见「环境验证」条），截图留档你的版本号。",
    "related": [
      "sys-env-path-venv-env",
      "sys-env-verify",
      "d2-k8",
      "d2-k9",
      "mig-k-path-venv"
    ]
  },
  {
    "id": "sys-env-path-venv-env",
    "kind": "knowledge",
    "title": "PATH、虚拟环境与.env：命令找不到与配置不生效的根源",
    "level": "必备",
    "category": "开发环境与应用架构 · 环境配置",
    "summary": "PATH 决定命令从哪找，虚拟环境隔离每个项目的依赖，.env 放秘密配置——三者是环境问题的高发区。",
    "acceptance": [],
    "practice": "为一个 Python 项目建.venv 并装一个包；再建.env 与.env.example，确认 Git 只跟踪后者。",
    "related": [
      "d2-k3",
      "mig-k-path-venv",
      "mig-k-vite-env",
      "tr-4",
      "sys-dir-files"
    ]
  },
  {
    "id": "sys-env-editor-agent",
    "kind": "knowledge",
    "title": "AI 编辑器与 CLI Agent 安装配置",
    "level": "必备",
    "category": "开发环境与应用架构 · 环境配置",
    "summary": "编辑器是看代码改代码的主场，CLI Agent 是终端里的执行者；装好后先配权限与项目规则，再让它动手。",
    "acceptance": [],
    "practice": "装好一个编辑器和（可选）一个 CLI Agent，写好 AGENTS.md，让它完成一次小改动并审 diff。",
    "related": [
      "d3-k3",
      "d3-k4",
      "tpl-3",
      "d4-k4",
      "mig-k-agent-permissions"
    ]
  },
  {
    "id": "sys-env-verify",
    "kind": "knowledge",
    "title": "环境验证命令清单：装完逐个敲，别靠感觉",
    "level": "必备",
    "category": "开发环境与应用架构 · 环境配置",
    "summary": "环境好不好不靠「装过了」，靠一组命令全部有正确输出：版本、路径、Git 身份、项目能启动。",
    "acceptance": [],
    "practice": "新建一个空文件夹，照清单从零验证到「浏览器打开页面」，全程计时，卡点记下来。",
    "related": [
      "sys-env-node-python-git",
      "sys-run-local",
      "sys-setup-acceptance",
      "tr-5"
    ]
  },
  {
    "id": "sys-env-install-fail",
    "kind": "trouble",
    "title": "环境装不上 / 命令找不到排错",
    "level": "必备",
    "category": "开发环境与应用架构 · 环境配置",
    "summary": "安装失败先分清四类：下载不到、装错架构、PATH 没生效、权限/杀毒拦截；对症处理别反复重装。",
    "acceptance": [],
    "practice": "下次安装失败时，先写下报错原文与分类，再动手；修好后把原因记进你的排错手册。",
    "related": [
      "sys-env-path-venv-env",
      "sys-env-verify",
      "tr-5",
      "d8-k3"
    ]
  },
  {
    "id": "sys-arch-layers",
    "kind": "knowledge",
    "title": "应用架构全景：前端 / 后端 / 数据库 / AI / 第三方分工",
    "level": "必备",
    "category": "开发环境与应用架构 · 应用架构",
    "summary": "一个完整应用五层分工：前端管界面、后端管规则、数据库管存储、AI 服务管智能、第三方管支付与文件等专业事。",
    "acceptance": [],
    "practice": "为你的产品画五层图，每层标注跑在哪、用什么工具、存什么数据。",
    "related": [
      "d2-k4",
      "d6-k1",
      "d6-k2",
      "sys-arch-request",
      "sys-arch-baas-vs-self"
    ]
  },
  {
    "id": "sys-arch-request",
    "kind": "knowledge",
    "title": "一次点击的请求链路：从按钮到数据库再回来",
    "level": "必备",
    "category": "开发环境与应用架构 · 应用架构",
    "summary": "用户点一下，请求依次穿过前端、API、后端、数据库/AI/第三方，再带着结果回来更新界面——排错就沿这条链找断点。",
    "acceptance": [],
    "practice": "打开浏览器开发者工具 Network，点一次你产品的核心按钮，逐项指出请求方法、状态码、返回数据。",
    "related": [
      "sys-arch-layers",
      "d6-k1",
      "q-k-devtools",
      "sys-run-data-ai",
      "mig-k-http-codes"
    ]
  },
  {
    "id": "sys-arch-baas-vs-self",
    "kind": "knowledge",
    "title": "BaaS 与自建后端、单体与拆分：架构选型",
    "level": "常用",
    "category": "开发环境与应用架构 · 应用架构",
    "summary": "小白默认 BaaS + 单体先跑通；当权限、成本、合规或规模逼你时，再自建后端或拆分服务。",
    "acceptance": [],
    "practice": "用选型四问评估你的产品，写下选 BaaS 还是自建、理由与退出方案。",
    "related": [
      "tool-20",
      "d6-k3",
      "sys-arch-layers",
      "q-k-selfhost-vs-cloud"
    ]
  },
  {
    "id": "sys-dir-tree",
    "kind": "knowledge",
    "title": "典型 Web / AI 项目目录树：每个文件夹干什么",
    "level": "必备",
    "category": "开发环境与应用架构 · 文件目录",
    "summary": "项目根目录是总部：src 放源码、public 放静态文件、tests 放测试、docs 放文档；看懂目录树就看懂项目骨架。",
    "acceptance": [],
    "practice": "打开一个真实项目，逐个文件夹写一句话职责；写不出的问 AI 并核对。",
    "related": [
      "sys-dir-files",
      "sys-dir-generated",
      "d2-k1",
      "d5-k2",
      "q-k-read-code"
    ]
  },
  {
    "id": "sys-dir-files",
    "kind": "knowledge",
    "title": "根目录关键文件：package.json / README / AGENTS.md /.gitignore",
    "level": "必备",
    "category": "开发环境与应用架构 · 文件目录",
    "summary": "根目录几个文件决定项目怎么装、怎么跑、AI 怎么干活、什么不能提交——改项目前先读它们。",
    "acceptance": [],
    "practice": "打开你的项目根目录，逐个文件说清作用；缺 README/AGENTS.md/.gitignore 的当天补齐。",
    "related": [
      "sys-dir-tree",
      "d2-k9",
      "tpl-3",
      "sys-env-path-venv-env",
      "mig-k-project-docs"
    ]
  },
  {
    "id": "sys-dir-generated",
    "kind": "knowledge",
    "title": "哪些文件不要手改：生成文件、依赖与构建产物",
    "level": "常用",
    "category": "开发环境与应用架构 · 文件目录",
    "summary": "node_modules、dist、锁文件、已执行的迁移——手改生成文件等于在复印件上改字，下次生成就消失还埋雷。",
    "acceptance": [],
    "practice": "在你的项目里标出全部生成文件/目录，确认它们都在.gitignore 或有明确管理方式。",
    "related": [
      "sys-dir-tree",
      "sys-run-build-deploy",
      "d8-k2",
      "mig-k-orm-migration"
    ]
  },
  {
    "id": "sys-run-local",
    "kind": "knowledge",
    "title": "本地运行原理：开发服务器、端口与热更新",
    "level": "必备",
    "category": "开发环境与应用架构 · 运行原理",
    "summary": "npm run dev 启动一个本地小服务器，把你的代码喂给浏览器；端口是门号，热更新让你改完立刻看到。",
    "acceptance": [],
    "practice": "启动你的项目，指出地址、端口、进程；改一行文案看热更新，再用 Ctrl+C 关掉并重启。",
    "related": [
      "mig-k-process-port",
      "mig-k-bind-host",
      "deep-tr-eaddrinuse",
      "sys-env-verify",
      "mig-k-vite-env"
    ]
  },
  {
    "id": "sys-run-build-deploy",
    "kind": "knowledge",
    "title": "构建与部署原理：从源码到用户浏览器",
    "level": "必备",
    "category": "开发环境与应用架构 · 运行原理",
    "summary": "构建把源码打包优化成浏览器能高效加载的产物，部署把产物放到服务器/CDN 上，域名与 HTTPS 让用户安全到达。",
    "acceptance": [],
    "practice": "在本地跑一次构建，打开产物目录看生成了什么；再部署到一个静态托管并绑测试域名走通全链。",
    "related": [
      "d9-k2",
      "d2-k5",
      "tr-13",
      "tr-3",
      "sys-dir-generated"
    ]
  },
  {
    "id": "sys-run-data-ai",
    "kind": "knowledge",
    "title": "数据与 AI 调用原理：API、数据库读写与流式输出",
    "level": "常用",
    "category": "开发环境与应用架构 · 运行原理",
    "summary": "界面背后的三类调用：调 API 拿数据、读写数据库存状态、调模型生成内容；流式让 AI 边生成边显示。",
    "acceptance": [],
    "practice": "给一个 AI 小功能画调用图：输入、后端处理、模型调用、流式返回、落库、计费点逐个标出。",
    "related": [
      "d7-k2",
      "d6-k2",
      "mig-k-sse-ws",
      "mig-k-chat-state-machine",
      "sys-arch-request"
    ]
  },
  {
    "id": "sys-run-logs",
    "kind": "knowledge",
    "title": "日志与排错原理：出问题先看哪里",
    "level": "常用",
    "category": "开发环境与应用架构 · 运行原理",
    "summary": "排错不是猜，是沿请求链路读证据：浏览器控制台与网络、后端日志、数据库记录、第三方控制台。",
    "acceptance": [],
    "practice": "故意制造一个错误（如改错 API 地址），用 Console+Network+后端日志三处证据定位它。",
    "related": [
      "q-k-devtools",
      "d2-k7",
      "d8-k3",
      "mig-k-structured-logs",
      "sys-arch-request"
    ]
  },
  {
    "id": "sys-setup-checklist",
    "kind": "template",
    "title": "从零搭建检查清单（系统/环境/架构/目录/运行）",
    "level": "必备",
    "category": "开发环境与应用架构 · 从零搭建与验收",
    "summary": "照顺序打勾：系统要求→账号网络→环境安装→验证→项目骨架→本地跑通→构建部署预演，一步不跳。",
    "acceptance": [],
    "practice": "复制清单到你的项目 docs/，逐项打勾并填证据，卡住的项回专题对应节补课。",
    "related": [
      "sys-overview",
      "sys-env-verify",
      "sys-setup-acceptance",
      "tpl-6",
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5"
    ]
  },
  {
    "id": "sys-setup-acceptance",
    "kind": "knowledge",
    "title": "搭建验收：四关全过才算环境真的好了",
    "level": "必备",
    "category": "开发环境与应用架构 · 从零搭建与验收",
    "summary": "环境关、项目关、架构关、运行关逐关验收；任何一关靠「应该没问题」，后面都会以报错形式讨回来。",
    "acceptance": [],
    "practice": "用四关标准给你的当前环境打分，没过的关列补齐动作与截止时间。",
    "related": [
      "sys-setup-checklist",
      "sys-env-verify",
      "sys-arch-layers",
      "sys-run-build-deploy"
    ]
  },
  {
    "id": "deep-k-11concepts",
    "kind": "knowledge",
    "title": "编程 11 大通用概念（JS / Python 双语对照）",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "变量、条件、循环、函数、数据结构、模块、异常、异步、类、I/O、报错堆栈——看懂 AI 代码的完整地基，两种语言对照学。",
    "acceptance": [],
    "practice": "让 AI 用同一小功能分别写 TS 与 Python 版，逐行对照标注 11 概念各出现在哪。",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "mig-k-async",
      "deep-k-command-dict",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "deep-k-command-dict",
    "kind": "knowledge",
    "title": "高频终端命令字典（文件 / Git / Node / Python / Docker / Nginx）",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "旧指南的命令速查大全按六组整理，并标注哪些是破坏性操作、执行前先确认什么。",
    "acceptance": [],
    "practice": "用 grep 在你的项目里搜一个关键词定位文件，再用 git diff 看最近改动。",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-doc-system"
    ]
  },
  {
    "id": "deep-k-doc-system",
    "kind": "knowledge",
    "title": "全栈工程 10 大文档体系（交接与 AI 协作的图纸）",
    "level": "常用",
    "category": "计算机与编程必备基础",
    "summary": "简介、结构、组件、架构、深挖、依赖、优化、排障、结论、环境附录——让任何人或 AI Agent 无歧义接手。",
    "acceptance": [],
    "practice": "用模板库「10 大工程文档模板」给你的项目补齐缺失维度。",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict"
    ]
  },
  {
    "id": "deep-k-work-modes",
    "kind": "knowledge",
    "title": "AI 协作六种工作模式 A–F 与入口判断",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "澄清→规格→计划→实现→审查→交付：先判断现在处于哪一步，再决定让 AI 做什么、不做什么。",
    "acceptance": [],
    "practice": "拿你当前任务判断入口模式，写下这一步 AI 的禁止事项。",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing",
      "d4-k3"
    ]
  },
  {
    "id": "deep-k-error-sink",
    "kind": "knowledge",
    "title": "错误沉淀：重复错误固化到规则、流程或门禁",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "AI 反复犯同一个错，靠重复提醒没用：判断该沉淀到 AGENTS.md、CONTEXT、SPEC、Skill 还是 CI。",
    "acceptance": [],
    "practice": "列出 AI 在你项目里犯过两次以上的错，逐条选沉淀位置并落地。",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing",
      "d4-k3"
    ]
  },
  {
    "id": "deep-k-quality-gates",
    "kind": "knowledge",
    "title": "质量门禁流水线与质量基线（本地 Hook 到 CI）",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "Agent 改代码→本地检查→Git Hook→推送→CI 完整检查→人工审查→合并部署；本地可跳过，CI 是最终门禁。",
    "acceptance": [],
    "practice": "给你的项目排一条门禁流水线，标注每道门查什么、谁能绕过。",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "mig-tool-ghactions",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "deep-k-skill-craft",
    "kind": "knowledge",
    "title": "Skill 结构与 description 写法（何时用 Skill、何时写 AGENTS.md）",
    "level": "进阶",
    "category": "提示、上下文与规格工程",
    "summary": "Skill 是按需加载的专项 SOP：SKILL.md 必备，scripts/references/assets 按需；description 决定 Agent 用不用它。",
    "acceptance": [],
    "practice": "用模板库「SKILL.md 骨架」把你重复三次的流程写成 Skill 并实测触发。",
    "related": [
      "d1-k2",
      "deep-k-project-combos",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing",
      "d4-k3"
    ]
  },
  {
    "id": "deep-k-project-combos",
    "kind": "knowledge",
    "title": "项目类型 × 范式组合（脚本到金融医疗怎么选深度）",
    "level": "常用",
    "category": "AI 编程认知与范式",
    "summary": "一次性脚本用 Vibe+基础测试，普通业务 Spec+Agent+CI，高风险领域强 Spec+受控 Agent+完整 Harness。",
    "acceptance": [],
    "practice": "给你的项目定组合并写明理由：风险在哪、门禁到哪层。",
    "related": [
      "d1-k2",
      "mig-k-doc-layers",
      "deep-k-work-modes",
      "deep-k-error-sink",
      "deep-k-skill-craft",
      "mig-k-agent-permissions",
      "mig-k-ai-doc-writing",
      "d4-k3"
    ]
  },
  {
    "id": "deep-k-tool-capabilities",
    "kind": "knowledge",
    "title": "AI 工具八大能力深挖（索引 / 记忆 / 闭环 / 专家团 / BYOK / 指令 / Worktree / MCP）",
    "level": "常用",
    "category": "AI 编程工具全景",
    "summary": "旧生态指南的能力矩阵逐项讲机制与最佳实践：选工具时逐项核对，而不是看品牌热度。",
    "acceptance": [],
    "practice": "用八大能力给你的两个候选工具逐项打分并写证据。",
    "related": [
      "d3-k1",
      "d1-k4",
      "mig-tool-fastapi",
      "mig-tool-nextjs",
      "d11-k4",
      "deep-c-repo-wiki",
      "deep-c-worktree",
      "gh-tpl-tool-four-fields"
    ]
  },
  {
    "id": "deep-k-ai-tutor",
    "kind": "knowledge",
    "title": "AI 导师四模式提问法（讲解 / 代码 / 出题 / 排错）",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "旧指南 AI 导师的四种模式迁移为提问方法：每种模式有固定问法与验收，不用真接模型也能用。",
    "acceptance": [],
    "practice": "用四模式各问一个你当前卡住的问题，记录哪种问法最有效。",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo",
      "d7-k5"
    ]
  },
  {
    "id": "deep-k-ai-code-review",
    "kind": "knowledge",
    "title": "AI 代码审查五维与五个经典反例",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "安全、性能可靠、架构规范、AI 规范、优化重构五维审查；五个预置反例训练识别硬编码、越权、注入与裸跑 Shell。",
    "acceptance": [],
    "practice": "逐个打开下方五个代码实验室，先自己找问题再看讲解。",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-quality-gates",
      "mig-tool-ghactions",
      "mig-tool-gitleaks"
    ]
  },
  {
    "id": "deep-k-ai-api-security",
    "kind": "knowledge",
    "title": "AI 接口安全工程：访问码 / 配额 / 并发 / 校验 / 注入边界",
    "level": "进阶",
    "category": "工程化、质量与安全",
    "summary": "旧指南服务端的安全设计迁移：密钥不下发、访问码定长比较、日配额防重启清零、并发闸门、严格校验、用户输入当数据。",
    "acceptance": [],
    "practice": "对照七条检查你自己的 AI 接口，缺哪条补哪条。",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "gh-tool-promptfoo",
      "d7-k5"
    ]
  },
  {
    "id": "deep-k-jwt-auth",
    "kind": "knowledge",
    "title": "JWT 鉴权与密码哈希（登录接口的正确形状）",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "密码只存哈希、令牌带过期、每个接口验身份与权限——旧指南鉴权代码的完整迁移。",
    "acceptance": [],
    "practice": "按下方代码实验室实现注册/登录并用错误密码与过期令牌各测一次。",
    "related": [
      "deep-k-fastapi-sse",
      "mig-k-backend-layers",
      "mig-k-schema-errors",
      "mig-k-task-queue",
      "mig-tool-fastapi",
      "mig-k-tenant-isolation",
      "mig-tpl-ai-review",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "deep-k-fastapi-sse",
    "kind": "knowledge",
    "title": "FastAPI 异步 API 与 SSE 端点（AI 后端最小骨架）",
    "level": "常用",
    "category": "后端、API 与数据库",
    "summary": "Pydantic 定义请求、异步路由处理、流式端点逐段推送——AI 后端最常用的最小骨架。",
    "acceptance": [],
    "practice": "按代码实验室起一个带校验的流式端点，前端逐字接收并中途取消。",
    "related": [
      "mig-k-backend-layers",
      "mig-k-schema-errors",
      "deep-k-jwt-auth",
      "mig-k-task-queue",
      "mig-tool-fastapi",
      "mig-k-tenant-isolation",
      "mig-tpl-ai-review",
      "deep-tr-cors-preflight"
    ]
  },
  {
    "id": "deep-tpl-clarify-prompt",
    "kind": "template",
    "title": "需求澄清提示词（一次只问一个问题）",
    "level": "必备",
    "category": "模板清单",
    "summary": "模糊想法先问出规格，不许 AI 直接写代码。",
    "acceptance": [],
    "practice": "拿一个模糊想法完整走一遍澄清",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo"
    ]
  },
  {
    "id": "deep-tpl-implement-prompt",
    "kind": "template",
    "title": "按 SPEC 实现提示词（先计划后动手）",
    "level": "必备",
    "category": "模板清单",
    "summary": "规格已确认时约束 AI 按计划小步实现并报告验证。",
    "acceptance": [],
    "practice": "用在一个真实小功能上",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo"
    ]
  },
  {
    "id": "deep-tpl-review-prompt",
    "kind": "template",
    "title": "独立代码审查提示词（Blocking 分级）",
    "level": "必备",
    "category": "模板清单",
    "summary": "让 AI 扮演独立审查者，按阻塞程度分级输出问题。",
    "acceptance": [],
    "practice": "审查你最近一次 AI 改动",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions"
    ]
  },
  {
    "id": "deep-tpl-permission-table",
    "kind": "template",
    "title": "Agent 权限分级表（12 类操作）",
    "level": "必备",
    "category": "模板清单",
    "summary": "哪些可自动、哪些需确认，贴在 AGENTS.md 里当闸口。",
    "acceptance": [],
    "practice": "按你的项目风险调整分级并写入 AGENTS.md",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions"
    ]
  },
  {
    "id": "deep-c-acid",
    "kind": "concept",
    "title": "事务与 ACID",
    "level": "常用",
    "category": "概念百科",
    "summary": "多步数据操作全有或全无：原子/一致/隔离/持久。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-pg-vs-mysql",
      "d6-k2",
      "mig-k-orm-migration",
      "d6-k6",
      "mig-k-pgvector",
      "ops-k-db-ops",
      "ops-k-backup-drill",
      "sc-kb"
    ]
  },
  {
    "id": "deep-c-guardrail",
    "kind": "concept",
    "title": "Guardrail 护栏",
    "level": "常用",
    "category": "概念百科",
    "summary": "约束 Agent 行为的规则与门禁：权限、校验、确认、审计。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-gitleaks",
      "mig-k-structured-logs",
      "mig-k-mock-llm",
      "mig-k-cicd",
      "d8-k7",
      "deep-k-ai-code-review",
      "deep-k-quality-gates",
      "mig-tool-ghactions"
    ]
  },
  {
    "id": "deep-c-worktree",
    "kind": "concept",
    "title": "Git Worktree",
    "level": "常用",
    "category": "概念百科",
    "summary": "同一仓库多目录多分支并行工作，隔离 Agent 改动。",
    "acceptance": [],
    "practice": "",
    "related": [
      "deep-k-tool-capabilities",
      "d3-k1",
      "d1-k4",
      "mig-tool-fastapi",
      "mig-tool-nextjs",
      "d11-k4",
      "deep-c-repo-wiki",
      "gh-tpl-tool-four-fields"
    ]
  },
  {
    "id": "deep-c-repo-wiki",
    "kind": "concept",
    "title": "Repo Wiki / 代码索引",
    "level": "常用",
    "category": "概念百科",
    "summary": "把代码库解析成结构图与向量索引供 Agent 精准取上下文。",
    "acceptance": [],
    "practice": "",
    "related": [
      "deep-k-tool-capabilities",
      "d3-k1",
      "d1-k4",
      "mig-tool-fastapi",
      "mig-tool-nextjs",
      "d11-k4",
      "deep-c-worktree",
      "gh-tpl-tool-four-fields"
    ]
  },
  {
    "id": "deep-tr-eaddrinuse",
    "kind": "trouble",
    "title": "EADDRINUSE 端口被占用",
    "level": "必备",
    "category": "排错手册",
    "summary": "启动服务报 address already in use，端口已被进程绑定。",
    "acceptance": [],
    "practice": "",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict"
    ]
  },
  {
    "id": "deep-tr-enoent",
    "kind": "trouble",
    "title": "ENOENT 文件找不到",
    "level": "必备",
    "category": "排错手册",
    "summary": "程序报文件不存在，明明文件就在项目里。",
    "acceptance": [],
    "practice": "",
    "related": [
      "d2-k1",
      "mig-k-process-port",
      "mig-k-bind-host",
      "d2-k5",
      "mig-k-path-venv",
      "deep-k-11concepts",
      "mig-k-async",
      "deep-k-command-dict"
    ]
  },
  {
    "id": "deep-tr-cors-preflight",
    "kind": "trouble",
    "title": "CORS 预检 OPTIONS 失败",
    "level": "常用",
    "category": "排错手册",
    "summary": "浏览器控制台报跨域，后端日志却没收到正式请求。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-css-layout",
      "mig-k-http-codes",
      "d7-k2",
      "mig-k-sse-ws",
      "d5-k1",
      "mig-k-browser-storage",
      "concept-26",
      "mig-k-nginx-sse"
    ]
  },
  {
    "id": "deep-tr-429-storm",
    "kind": "trouble",
    "title": "429 限流与重试风暴",
    "level": "常用",
    "category": "排错手册",
    "summary": "AI 接口频繁 429，越重试越严重。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo"
    ]
  },
  {
    "id": "deep-tr-agent-loop",
    "kind": "trouble",
    "title": "Agent 循环停不下来",
    "level": "进阶",
    "category": "排错手册",
    "summary": "智能体反复调工具不收敛，成本持续上涨。",
    "acceptance": [],
    "practice": "",
    "related": [
      "mig-k-tool-calling-hitl",
      "d7-k3",
      "d7-k7",
      "mig-k-fallback",
      "mig-k-context-window-mgmt",
      "deep-k-ai-tutor",
      "deep-k-ai-api-security",
      "gh-tool-promptfoo"
    ]
  },
  {
    "id": "u26-k-four-piece",
    "kind": "knowledge",
    "title": "四件套总览：AGENTS.md + Skills + Spec + MCP 2026",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "2026 年协作标准收敛为四件套：AGENTS.md 管项目指令、Skills 管可复用流程、Spec 管需求真相源、MCP 管工具与数据连接；各工具私有 rules/commands 写法统一到这套。",
    "acceptance": [],
    "practice": "为当前项目补齐最小四件套：一页 AGENTS.md、一个跑通三次的 Skill、一页带验收的 Spec、一个只读小权限 MCP，并逐项验证智能体真的读到了。",
    "related": [
      "u26-k-agents-md",
      "u26-k-agent-skills",
      "u26-k-spec-driven",
      "u26-k-mcp2026",
      "d4-k4"
    ]
  },
  {
    "id": "u26-k-agents-md",
    "kind": "knowledge",
    "title": "AGENTS.md：跨工具项目指令标准",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "放在仓库根目录（可子目录分层）的项目指令文件，只写智能体猜不到的命令、约定与禁区；CLAUDE.md 仅作兼容/导入，不再各工具一份规则。",
    "acceptance": [],
    "practice": "用模板库「AGENTS.md 短地图模板」为项目写一页，删掉智能体能从代码猜到的内容，只留命令、约定、禁区与验收。",
    "related": [
      "tpl-3",
      "d4-k4"
    ]
  },
  {
    "id": "u26-k-agent-skills",
    "kind": "knowledge",
    "title": "Agent Skills（SKILL.md）：可复用流程技能包",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "把团队/个人重复流程沉淀为文件夹技能包：SKILL.md frontmatter 写清何时触发，正文给步骤，脚本与参考资料随包走；与 AGENTS.md 分工——流程按需加载，规则常驻。",
    "acceptance": [],
    "practice": "挑一个重复三次的流程（发布检查/周报/数据处理）用 SKILL.md 模板写成技能包，在新会话里验证触发与产出。",
    "related": [
      "d4-k7",
      "u26-tpl-skill-md",
      "deep-k-skill-craft"
    ]
  },
  {
    "id": "u26-k-spec-driven",
    "kind": "knowledge",
    "title": "Spec-Driven Development：规格驱动开发流程",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "需求文档从「给人看的 PRD」变成智能体执行与验收的真相源：constitution→specify→clarify→plan→tasks→implement→converge，spec 入 git、验收标准可测。",
    "acceptance": [],
    "practice": "用 Spec-Driven 模板为下一个功能走一遍轻量版：原则三条、验收五条、任务拆步、做完 converge 对照。",
    "related": [
      "d4-k3",
      "tpl-1",
      "d1-k2"
    ]
  },
  {
    "id": "u26-k-mcp2026",
    "kind": "knowledge",
    "title": "MCP 2026-07-28 无状态版：旧教程要加版本注脚",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "MCP 在 2026-07-28 变成无状态协议：删 initialize 握手与 Mcp-Session-Id、新增 server/discover、每请求 _meta、MRTR 与缓存提示；旧 2025 版教程的握手/会话写法已过期。",
    "acceptance": [],
    "practice": "盘点你已接的 MCP：标注协议版本、来源、权限范围；旧版写法对照官方发布文改一处并验证。",
    "related": [
      "d7-k6",
      "tool-33",
      "u26-tr-skill-mcp-supply"
    ]
  },
  {
    "id": "u26-k-permission-sandbox",
    "kind": "knowledge",
    "title": "权限、沙箱与审批：阶段 0 就要设的护栏",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "信任从口号变成工程：只读 / 工作区写 / 联网 / 部署分级授权，auto-approve 是风险源；密钥不进上下文，生产操作人工确认——从第一个项目就设，不等进阶章。",
    "acceptance": [],
    "practice": "为当前工具设默认权限档：工作区写、联网需确认、部署人工；再故意让它做一次越界操作，验证会被拦或询问。",
    "related": [
      "d8-k5",
      "mig-k-agent-permissions",
      "deep-tpl-permission-table",
      "u26-k-owasp-agentic"
    ]
  },
  {
    "id": "u26-k-owasp-agentic",
    "kind": "knowledge",
    "title": "OWASP Agentic Top 10：智能体安全必备清单",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "OWASP 发布 Top 10 for Agentic Applications 2026：目标劫持、工具滥用、身份权限、供应链、记忆投毒等风险进必备清单；LLM Top 10 2026 中 Excessive Agency（过度自主）升至第 3。",
    "acceptance": [],
    "practice": "对照 OWASP Agentic 清单给当前项目逐项打勾，缺口写进安全体检清单并排期修复。",
    "related": [
      "d7-k8",
      "q-c-prompt-injection",
      "tpl-7",
      "u26-k-permission-sandbox"
    ]
  },
  {
    "id": "u26-k-private-eval",
    "kind": "knowledge",
    "title": "自建私有评测集：不看榜单看自己的回归",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "公开榜单可信度下降：OpenAI 2026-02 停报 SWE-bench Verified（污染 + 59.4% 审计任务测试有实质问题）；用自己仓库 20–50 个真实任务做回归集，测成功率、成本、耗时与人工返工。",
    "acceptance": [],
    "practice": "用私有评测集模板收集 20 个真实任务，给当前工具/模型跑一轮并记录四指标。",
    "related": [
      "d7-k7",
      "u26-tpl-private-eval",
      "gh-tool-promptfoo",
      "gh-k-hot-cases"
    ]
  },
  {
    "id": "u26-k-cost-metering",
    "kind": "knowledge",
    "title": "成本计量素养：credits / tokens / 努力程度与止损",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "免费退潮、计量变细：Copilot、Trae、零代码平台普遍从请求数/无限转 credits/tokens/努力程度计量；订阅不等于无限，必须教成本预算与止损。",
    "acceptance": [],
    "practice": "用成本预算模板给核心工具与模型 API 设月预算、80% 告警与止损动作，并演练一次超限降级。",
    "related": [
      "d9-k4",
      "sc-cost",
      "q-c-quota"
    ]
  },
  {
    "id": "u26-k-context-ops",
    "kind": "knowledge",
    "title": "上下文工程实操：write / select / compress / isolate",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "上下文工程取代孤立提示词技巧成为方法论核心：决定智能体全程看到什么——指令、工具定义、检索、记忆、工具结果的预算管理；提示词只保留任务表达子集。",
    "acceptance": [],
    "practice": "复盘最近一次翻车对话：标注哪段上下文该 write/select/compress/isolate，重开会话用新组织方式重做并对比返工。",
    "related": [
      "d4-k4",
      "u26-c-context-rot",
      "u26-tr-context-pollution"
    ]
  },
  {
    "id": "u26-k-agentic-rag",
    "kind": "knowledge",
    "title": "Agentic RAG：检索即工具，朴素 RAG 降为入门演示",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "主线换成混合检索（BM25+向量）+rerank、层级索引与检索即工具：智能体自己决定查什么、查几次；「切块→向量→top-k」朴素 RAG 与选向量库长篇对比降为原理演示，pgvector 往往够用。",
    "acceptance": [],
    "practice": "给现有知识库加一路 BM25 与 rerank，用 20 条真实问题对比改造前后的引用正确率。",
    "related": [
      "d7-k4",
      "mig-k-hybrid-search",
      "sc-kb"
    ]
  },
  {
    "id": "u26-k-three-paths",
    "kind": "knowledge",
    "title": "三路径选型：国内直连 / 国际主流 / 开源 BYOK",
    "level": "必备",
    "category": "AI 编程工具全景",
    "summary": "编辑器、CLI、云端 Agent、PR 审查互相长齐，差异变成模型绑定、计费计量、权限沙箱与生态；主线只教三选一路径，避免十工具巡礼。",
    "acceptance": [],
    "practice": "用三路径对照表选定你的主路径与备选，写清账号、计量、沙箱默认与退出路径，再装工具。",
    "related": [
      "d3-k1",
      "d3-k3",
      "d3-k4",
      "u26-k-dual-stack"
    ]
  },
  {
    "id": "u26-k-dual-stack",
    "kind": "knowledge",
    "title": "国内外双栈：BaaS / 部署 / 支付 / 合规对照",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "同一产品两套栈：国内 CloudBase/阿里云 + 微信/支付宝 + ICP 备案；出海 Vercel/Cloudflare + Supabase + MoR。先定用户在哪，再选栈，不要混搭到处卡。",
    "acceptance": [],
    "practice": "用双栈清单为你的产品逐层选定：BaaS、部署、支付、合规，每层写主体要求与替代方案。",
    "related": [
      "d10-k4",
      "tool-28",
      "sc-global"
    ]
  },
  {
    "id": "u26-k-cn-compliance",
    "kind": "knowledge",
    "title": "国内合规上线清单：备案登记、内容标识与 ICP",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "面向国内公众的 AI 服务要过合规关：调用已备案模型做公众服务走「登记」、深度合成算法备案、生成合成内容显式+隐式标识、公示编号；ICP 备案与主体/支付绑定。非法律意见，以官方公告为准。",
    "acceptance": [],
    "practice": "用国内合规清单逐项核对你的产品：主体、备案/登记、标识、隐私、支付，缺口排期补齐再上线。",
    "related": [
      "pf-k-finance-legal",
      "d9-k3",
      "d9-k2"
    ]
  },
  {
    "id": "u26-k-cloud-agent-pr",
    "kind": "knowledge",
    "title": "云端 / 并行 Agent 与 PR 工作流",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "Issue→云端 agent→PR→自动审查→人工合并已成标配；多 worktree 并行与冲突管理决定提速还是添乱。生成与评判分离：写代码的和审代码的不是同一个。",
    "acceptance": [],
    "practice": "选一个小 Issue 走完整链路：云端/本地 agent 出 PR、自动检查、你审 diff 合并，记录返工点。",
    "related": [
      "d4-k5",
      "d4-k6",
      "deep-c-worktree",
      "gh-tr-parallel-conflict"
    ]
  },
  {
    "id": "u26-k-model-routing",
    "kind": "knowledge",
    "title": "模型路由与网关：小模型做路由、大模型做难题",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "用网关统一接入多模型：分类/路由/批量走便宜快速模型，难题走强模型；BYOK 与聚合网关解决账号、计量与切换成本。",
    "acceptance": [],
    "practice": "给现有 AI 功能加一层路由：简单任务走小模型、复杂走大模型，用评测集验证质量不降、成本下降。",
    "related": [
      "d3-k5",
      "tool-16",
      "u26-k-cost-metering",
      "u26-c-byok"
    ]
  },
  {
    "id": "u26-k-zero-code-graduation",
    "kind": "knowledge",
    "title": "零代码毕业标准：何时迁到自有仓库 + IDE Agent",
    "level": "常用",
    "category": "AI 编程工具全景",
    "summary": "零代码/AI 应用构建适合原型、内部工具、落地页；导出代码质量、数据库与权限、长期维护成本必须设毕业标准，到了就迁，不要硬撑。",
    "acceptance": [],
    "practice": "为你的零代码产品写毕业标准三条并实测一次导出：代码能跑、数据能带走、域名是自己的。",
    "related": [
      "d3-k2",
      "tool-4",
      "tool-3",
      "q-k-exit-migration"
    ]
  },
  {
    "id": "u26-tool-devin-desktop",
    "kind": "tool",
    "title": "Devin Desktop（原 Windsurf）",
    "level": "常用",
    "category": "AI 编辑器",
    "summary": "Windsurf 于 2026-06-02 更名为 Devin Desktop，Cascade 退役→Devin Local，支持 ACP 第三方 agent；旧名 Windsurf/Cascade 只作别名检索。",
    "acceptance": [],
    "practice": "用免费额度或试用跑通你的最小真实任务（不是官方演示），记下计量方式、导出能力与替代方案再决定付费。",
    "related": [
      "u26-k-three-paths",
      "d7-k6"
    ]
  },
  {
    "id": "u26-tool-qoder-cn",
    "kind": "tool",
    "title": "Qoder CN（原通义灵码）",
    "level": "常用",
    "category": "AI 编辑器",
    "summary": "通义灵码 2026 年品牌升级为 Qoder CN：IDE+插件+CLI，存量代码库/Repo Wiki 为卖点，国内直连路径代表之一。",
    "acceptance": [],
    "practice": "用免费额度或试用跑通你的最小真实任务（不是官方演示），记下计量方式、导出能力与替代方案再决定付费。",
    "related": [
      "u26-k-three-paths",
      "tool-7",
      "tool-8"
    ]
  },
  {
    "id": "u26-tool-antigravity",
    "kind": "tool",
    "title": "Google Antigravity（桌面 / IDE / CLI）",
    "level": "常用",
    "category": "CLI 智能体",
    "summary": "Google 桌面/IDE/CLI 一体的编程智能体，国际主流路径选项之一。",
    "acceptance": [],
    "practice": "用免费额度或试用跑通你的最小真实任务（不是官方演示），记下计量方式、导出能力与替代方案再决定付费。",
    "related": [
      "u26-k-three-paths"
    ]
  },
  {
    "id": "u26-c-context-rot",
    "kind": "concept",
    "title": "Context Rot（上下文腐烂）",
    "level": "必备",
    "category": "概念百科",
    "summary": "上下文越长、塞得越满，模型表现反而下降的现象：无关与过期信息稀释注意力，长窗口不等于可塞满。",
    "acceptance": [],
    "practice": "在你当前项目里指出它出现在哪、解决什么问题，并说清不用它会怎样。",
    "related": [
      "u26-k-context-ops",
      "d4-k4"
    ]
  },
  {
    "id": "u26-c-credits",
    "kind": "concept",
    "title": "AI Credits（计量额度）",
    "level": "必备",
    "category": "概念百科",
    "summary": "从请求数/无限转按 credits/tokens/努力程度计量的额度单位，如 Copilot 1 credit=$0.01（2026-06-01 转 AI Credits 转述）。",
    "acceptance": [],
    "practice": "在你当前项目里指出它出现在哪、解决什么问题，并说清不用它会怎样。",
    "related": [
      "u26-k-cost-metering",
      "q-c-quota",
      "tool-9"
    ]
  },
  {
    "id": "u26-c-byok",
    "kind": "concept",
    "title": "BYOK（Bring Your Own Key）",
    "level": "常用",
    "category": "概念百科",
    "summary": "自带 API key 用开源壳或平台：模型选择与成本自己掌控，可接国产 API；key 保管与限额也自己负责。",
    "acceptance": [],
    "practice": "在你当前项目里指出它出现在哪、解决什么问题，并说清不用它会怎样。",
    "related": [
      "u26-k-three-paths",
      "tool-13"
    ]
  },
  {
    "id": "u26-tpl-skill-md",
    "kind": "template",
    "title": "SKILL.md 技能包模板",
    "level": "必备",
    "category": "模板清单",
    "summary": "文件夹技能包骨架：frontmatter 触发描述 + 步骤 + 脚本/参考资料，第三方包先审查再运行。",
    "acceptance": [],
    "practice": "把一个跑通三次的流程写成技能包，新会话验证触发准确、产出稳定。",
    "related": [
      "u26-k-agent-skills",
      "d4-k7"
    ]
  },
  {
    "id": "u26-tpl-private-eval",
    "kind": "template",
    "title": "私有评测集模板（20–50 真实任务）",
    "level": "必备",
    "category": "模板清单",
    "summary": "用自己仓库/产品的真实任务做回归：成功率、成本、耗时、人工返工四指标，榜单只作初筛。",
    "acceptance": [],
    "practice": "收集 20 条真实任务跑出基线，之后每次选型变更都对比。",
    "related": [
      "u26-k-private-eval",
      "d7-k7"
    ]
  },
  {
    "id": "u26-tr-billing-spike",
    "kind": "trouble",
    "title": "计费暴涨 / credits 耗尽",
    "level": "必备",
    "category": "排错手册",
    "summary": "账单异常飙升或 credits 突然耗尽产品停摆，先止血再定位计量口径。",
    "acceptance": [],
    "practice": "",
    "related": [
      "sc-cost",
      "u26-k-cost-metering"
    ]
  },
  {
    "id": "u26-tr-context-pollution",
    "kind": "trouble",
    "title": "上下文污染 / 越聊越糊涂",
    "level": "常用",
    "category": "排错手册",
    "summary": "长对话后智能体答非所问、忘约定、重复犯错，context rot 已发生。",
    "acceptance": [],
    "practice": "",
    "related": [
      "u26-k-context-ops",
      "u26-c-context-rot"
    ]
  },
  {
    "id": "u26-tr-skill-mcp-supply",
    "kind": "trouble",
    "title": "Skill / MCP 供应链风险",
    "level": "必备",
    "category": "排错手册",
    "summary": "第三方 skill 或 MCP server 来源不明、权限过宽，等于引入可执行指令与数据外泄通道。",
    "acceptance": [],
    "practice": "",
    "related": [
      "u26-k-agent-skills",
      "u26-k-mcp2026",
      "u26-k-owasp-agentic"
    ]
  },
  {
    "id": "u26-tr-cn-access",
    "kind": "trouble",
    "title": "国内访问 / 备案 / 收款卡点",
    "level": "常用",
    "category": "排错手册",
    "summary": "产品做完才发现国内打不开、备案没过、收款主体不对，卡在上线最后一公里。",
    "acceptance": [],
    "practice": "",
    "related": [
      "u26-k-dual-stack",
      "u26-k-cn-compliance",
      "u26-k-three-paths"
    ]
  },
  {
    "id": "ops-k-server-selection",
    "kind": "knowledge",
    "title": "服务器选型：云厂商、轻量、VPS 与配置带宽",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "先按用户在哪、要不要备案、运维能力选形态，再看配置；小产品多数情况 2 核 2–4G 起步足够，带宽与流量计费比 CPU 更容易爆账单。",
    "acceptance": [],
    "practice": "为你的产品写一页选型表：形态、地域、配置、带宽计费方式、备案路径、年成本（按续费价）、迁移出口，各选一个候选并写理由。",
    "related": [
      "tool-24",
      "d9-k2",
      "d9-k3",
      "ops-k-cost-ledger",
      "ops-tool-cloud-console"
    ]
  },
  {
    "id": "ops-k-linux-daily",
    "kind": "knowledge",
    "title": "Linux 日常：文件、权限、进程、磁盘与网络",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "运维日常就五件事：看文件、看权限、看进程、看磁盘、看网络；每件都有只读命令，先看清再动手。",
    "acceptance": [],
    "practice": "在一台练习机（或本地虚拟机/容器）上完成：建普通用户、建目录设 750、放一个 600 的配置文件、用 ss 看监听端口、用 df/du 找最大目录，全程记录命令与输出。",
    "related": [
      "mig-k-linux-hardening",
      "ops-k-ssh",
      "ops-k-resource-trouble",
      "deep-k-command-dict"
    ]
  },
  {
    "id": "ops-k-ssh",
    "kind": "knowledge",
    "title": "SSH 密钥、config、跳板机与隧道",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "SSH 是服务器的正门：密钥登录、关密码、config 别名、跳板机收敛入口、隧道临时访问内网服务；改配置前先留后路。",
    "acceptance": [],
    "practice": "生成一对密钥，用 config 别名登录练习机；再用 -L 隧道把练习机上的一个本机服务映射到自己电脑浏览器访问，访问后关掉隧道。",
    "related": [
      "mig-k-linux-hardening",
      "ops-k-users-firewall",
      "ops-tr-ssh-locked",
      "ops-tool-ssh-client"
    ]
  },
  {
    "id": "ops-k-users-firewall",
    "kind": "knowledge",
    "title": "用户、sudo、防火墙、安全组与 fail2ban",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "三层门：云安全组（最外层）、系统防火墙 ufw/firewalld、fail2ban 封爆破；只开必要端口，数据库与管理口永不公网。",
    "acceptance": [],
    "practice": "在练习机上：建普通用户并配 sudo、ufw 只放行 SSH 与 80/443 后启用、装 fail2ban 看封禁状态；最后从外部验证只有预期端口可达。",
    "related": [
      "ops-k-ssh",
      "ops-c-security-group",
      "mig-k-linux-hardening",
      "ops-tool-cloud-console"
    ]
  },
  {
    "id": "ops-k-nginx-caddy",
    "kind": "knowledge",
    "title": "Nginx / Caddy 反向代理与 HTTPS 证书",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "反向代理是网站正门：域名路由、HTTPS 终止、静态文件、限流与日志都在这一层；Caddy 自动证书最省心，Nginx 生态最全。",
    "acceptance": [],
    "practice": "用 Caddy 或 Nginx 把一个本机应用反代到测试域名并启用 HTTPS；故意写错一处配置，验证校验命令能拦下；再检查证书到期日。",
    "related": [
      "mig-k-nginx-sse",
      "d2-k5",
      "ops-k-ports-dns",
      "ops-tool-certbot",
      "ops-tr-cert"
    ]
  },
  {
    "id": "ops-k-docker-prod",
    "kind": "knowledge",
    "title": "Docker Compose 生产部署",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "Compose 把应用+数据库+缓存编排成一份可复现的部署：镜像打版本标签、数据卷独立、秘密走 env、只绑本机端口、日志限大小。",
    "acceptance": [],
    "practice": "把一个应用+数据库写成生产版 compose：版本标签、数据卷、env 秘密、本机绑定、日志轮转、healthcheck；演练换旧标签回滚一次。",
    "related": [
      "mig-k-docker-compose",
      "mig-k-docker-multistage",
      "ops-tool-panel",
      "ops-k-backup-drill"
    ]
  },
  {
    "id": "ops-k-systemd",
    "kind": "knowledge",
    "title": "systemd 进程守护与开机自启",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "不用 Docker 时，systemd 是应用的保姆：开机自启、崩溃重启、日志统一进 journal、资源限制与沙箱选项一应俱全。",
    "acceptance": [],
    "practice": "把一个小应用写成 systemd 服务：普通用户运行、开机自启、崩溃重启；手动杀掉进程验证自动拉起，重启练习机验证自启。",
    "related": [
      "ops-k-logs",
      "ops-k-docker-prod",
      "sys-run-logs"
    ]
  },
  {
    "id": "ops-k-ports-dns",
    "kind": "knowledge",
    "title": "端口、网络与 DNS 排查",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "网站打不开先分层：DNS 解析对不对、端口通不通、代理转没转、应用活没活；每层一条只读命令定位。",
    "acceptance": [],
    "practice": "对一个正常站点走完 dig→curl -v→ss 全链路并记录；再对一个故意关掉的服务重复，写下每层输出差异。",
    "related": [
      "d2-k5",
      "ops-k-nginx-caddy",
      "ops-tr-site-down",
      "mig-k-process-port"
    ]
  },
  {
    "id": "ops-k-logs",
    "kind": "knowledge",
    "title": "日志：journalctl、logrotate 与结构化日志",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "日志是黑匣子：systemd 服务用 journalctl，文件日志靠 logrotate 轮转，应用日志结构化带时间/级别/请求 ID，且永不打秘密。",
    "acceptance": [],
    "practice": "给你的应用日志加级别与请求 ID；在练习机上用 journalctl 按时间窗+错误级别过滤一次；给一个文件日志配 logrotate 并手动触发轮转验证。",
    "related": [
      "ops-k-systemd",
      "mig-k-structured-logs",
      "ops-tr-disk-full",
      "d8-k7"
    ]
  },
  {
    "id": "ops-k-monitoring",
    "kind": "knowledge",
    "title": "监控告警：可用性、资源、错误与到期",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "四类告警缺一不可：站点可用性、服务器资源、应用错误、证书/域名/余额到期；告警要能真收到，且分级不刷屏。",
    "acceptance": [],
    "practice": "给线上站点配外部探活+磁盘告警+证书到期告警，主动停掉测试服务验证告警真到达你的手机，并记录到达时延。",
    "related": [
      "ops-tool-uptime-kuma",
      "tool-39",
      "d8-k7",
      "ops-k-incident"
    ]
  },
  {
    "id": "ops-k-backup-drill",
    "kind": "knowledge",
    "title": "备份与恢复演练：快照不等于备份",
    "level": "必备",
    "category": "部署、运维与成本",
    "summary": "3-2-1 原则：3 份副本、2 种介质、1 份异地；云快照防手滑不防账号/勒索，备份必须真恢复过才算数。",
    "acceptance": [],
    "practice": "给数据库配每日自动备份到异地对象存储，失败发告警；然后真恢复到临时库一次，记录耗时与数据校验结果。",
    "related": [
      "d8-k6",
      "mig-k-rpo-rto",
      "ops-tool-rclone",
      "ops-tool-rsync",
      "ops-k-db-ops"
    ]
  },
  {
    "id": "ops-k-resource-trouble",
    "kind": "knowledge",
    "title": "CPU、内存、磁盘与 IO 排查",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "机器变慢先分清瓶颈：CPU 算不过来、内存不够换页、磁盘满了、IO 等待；top/free/df/iostat 四件套定位。",
    "acceptance": [],
    "practice": "在练习机上人为吃满一种资源（如写大文件占磁盘），用四件套定位并恢复；记录每条命令看到的异常长什么样。",
    "related": [
      "ops-k-linux-daily",
      "ops-tr-disk-full",
      "ops-tr-oom",
      "ops-k-monitoring"
    ]
  },
  {
    "id": "ops-k-db-ops",
    "kind": "knowledge",
    "title": "数据库运维：连接、慢查询、权限与升级",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "数据库是产品的心脏：连接池防打爆、慢查询加索引、账号最小权限、备份先行再升级；公网永不直连。",
    "acceptance": [],
    "practice": "给你的数据库：确认监听地址与账号权限、开慢查询日志、找一条慢查询用 EXPLAIN 分析并优化；演练一次备份恢复到临时库。",
    "related": [
      "ops-k-backup-drill",
      "ops-k-users-firewall",
      "d5-k1",
      "tool-20"
    ]
  },
  {
    "id": "ops-k-patching",
    "kind": "knowledge",
    "title": "系统更新、补丁与重启窗口",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "补丁分三层：系统安全更新、运行时与依赖、容器基础镜像；自动装安全补丁，重启选低峰并提前备份。",
    "acceptance": [],
    "practice": "在练习机开启自动安全更新，手动走一次月度更新+重启+验证清单；查你生产系统版本的 EOL 日期并记进日历。",
    "related": [
      "ops-k-backup-drill",
      "ops-tool-panel",
      "d8-k4"
    ]
  },
  {
    "id": "ops-k-cost-ledger",
    "kind": "knowledge",
    "title": "服务器成本账：带宽、流量、快照与出口",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "服务器账单的大头常不在实例：带宽/流量、对象存储出口、快照与闲置资源；每月对账、设预算告警、清闲置。",
    "acceptance": [],
    "practice": "拉出上月云账单按五类归类，找出前三项成本与一项可清闲置；设好预算三档告警并验证能收到。",
    "related": [
      "d9-k4",
      "ops-k-server-selection",
      "sc-cost"
    ]
  },
  {
    "id": "ops-k-incident",
    "kind": "knowledge",
    "title": "故障手册 Runbook：分级、止血、回滚与复盘",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "故障时靠手册不靠记忆：先分级止血、再定位根因、最后复盘改系统；每类常见故障一页纸处理步骤。",
    "acceptance": [],
    "practice": "用模板写你的第一版 Runbook（至少站点打不开、磁盘满、证书过期三类），并演练一次 502 处理全流程计时。",
    "related": [
      "ops-tpl-incident-runbook",
      "ops-k-monitoring",
      "ops-tr-site-down",
      "d8-k3"
    ]
  },
  {
    "id": "ops-k-cron",
    "kind": "knowledge",
    "title": "定时任务：cron、systemd timer 与巡检",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "备份、清理、报表、证书续期、巡检都靠定时任务；任务要防重叠、记日志、失败告警，时区先对齐。",
    "acceptance": [],
    "practice": "给备份脚本上定时任务：绝对路径、flock 防重叠、日志落文件、失败发告警；第二天验证日志与备份文件真实生成。",
    "related": [
      "ops-k-backup-drill",
      "ops-k-logs"
    ]
  },
  {
    "id": "ops-tool-cloud-console",
    "kind": "tool",
    "title": "云控制台与安全组（阿里云 / 腾讯云 / AWS 等）",
    "level": "必备",
    "category": "服务器与运维",
    "summary": "服务器的驾驶舱：实例、安全组、快照、监控、账单告警都在这里；账号本身是最高权限，必须开 MFA。",
    "acceptance": [],
    "practice": "登录控制台完成：开 MFA、设预算三档告警、安全组只留 80/443/受限 SSH、确认救援/VNC 入口可用。",
    "related": [
      "ops-k-server-selection",
      "ops-k-users-firewall",
      "ops-c-security-group",
      "tool-24"
    ]
  },
  {
    "id": "ops-tool-panel",
    "kind": "tool",
    "title": "服务器面板（宝塔 / 1Panel 类）",
    "level": "常用",
    "category": "服务器与运维",
    "summary": "图形化管网站、数据库、证书与文件，上手快；但面板本身是高权限攻击面，用就必须加固，不用就别装。",
    "acceptance": [],
    "practice": "若使用面板：改默认端口与强口令、开 MFA/访问 IP 白名单、只从官方渠道安装并及时更新、面板数据与站点一起备份。",
    "related": [
      "ops-k-nginx-caddy",
      "ops-k-patching",
      "ops-k-users-firewall"
    ]
  },
  {
    "id": "ops-tool-uptime-kuma",
    "kind": "tool",
    "title": "Uptime Kuma（可用性监控）",
    "level": "常用",
    "category": "服务器与运维",
    "summary": "自托管探活工具：HTTP/端口/证书到期监控+多通道告警，轻量够一人公司用；探活机别与被监控机同生共死。",
    "acceptance": [],
    "practice": "部署 Uptime Kuma 监控你的站点健康接口+证书到期，配一个即时通讯告警，停测试服务验证到达。",
    "related": [
      "ops-k-monitoring",
      "tool-39",
      "ops-k-incident"
    ]
  },
  {
    "id": "ops-tool-rclone",
    "kind": "tool",
    "title": "rclone（云存储同步与异地备份）",
    "level": "常用",
    "category": "服务器与运维",
    "summary": "把备份同步到对象存储/网盘的瑞士军刀：支持主流云存储、加密、增量与校验，异地备份的标准件。",
    "acceptance": [],
    "practice": "用 rclone 把一份备份同步到异地对象存储，开启版本保留，再下载回来校验完整性。",
    "related": [
      "ops-k-backup-drill",
      "ops-tool-rsync",
      "ops-k-cron"
    ]
  },
  {
    "id": "ops-tool-rsync",
    "kind": "tool",
    "title": "rsync / scp / SFTP（文件同步与传输）",
    "level": "常用",
    "category": "服务器与运维",
    "summary": "服务器间传文件与增量同步的老牌工具：rsync 只传差异、scp 简单拷贝、SFTP 图形化管理；都走 SSH 通道。",
    "acceptance": [],
    "practice": "用 rsync --dry-run 预览一次同步差异，确认无误后真同步一个目录到练习机并校验。",
    "related": [
      "ops-k-backup-drill",
      "ops-tool-rclone",
      "ops-k-ssh"
    ]
  },
  {
    "id": "ops-tool-ssh-client",
    "kind": "tool",
    "title": "SSH 客户端与终端工具",
    "level": "必备",
    "category": "服务器与运维",
    "summary": "连服务器的入口：系统终端+OpenSSH 足够，图形客户端管多机与 SFTP；私钥保管与会话纪律比功能重要。",
    "acceptance": [],
    "practice": "用系统终端+config 别名登录你的服务器，验证密钥登录与隧道各一次；确认私钥权限 600 且不在仓库里。",
    "related": [
      "ops-k-ssh",
      "ops-tr-ssh-locked"
    ]
  },
  {
    "id": "ops-tool-certbot",
    "kind": "tool",
    "title": "Certbot / ACME 证书自动化",
    "level": "常用",
    "category": "服务器与运维",
    "summary": "Let's Encrypt 免费证书的自动申请与续期：Nginx 场景标配；Caddy 用户内置 ACME 可不用它。",
    "acceptance": [],
    "practice": "为测试域名申请证书并演练续期（dry-run），确认自动续期任务存在且到期告警已配。",
    "related": [
      "ops-k-nginx-caddy",
      "ops-tr-cert",
      "ops-k-monitoring"
    ]
  },
  {
    "id": "ops-tool-diagnostics",
    "kind": "tool",
    "title": "排查工具箱（ss / curl / dig / journalctl / htop）",
    "level": "必备",
    "category": "服务器与运维",
    "summary": "五件只读排查工具覆盖八成故障：看端口、测 HTTP、查 DNS、看日志、看资源；先观察后动手。",
    "acceptance": [],
    "practice": "对一个正常站点依次跑 ss/curl/dig/journalctl/htop 并解释每份输出；收藏成你的排查顺序卡。",
    "related": [
      "ops-k-ports-dns",
      "ops-k-logs",
      "ops-k-resource-trouble",
      "ops-tr-site-down"
    ]
  },
  {
    "id": "ops-tpl-server-init",
    "kind": "template",
    "title": "新服务器初始化清单（上机第一小时）",
    "level": "必备",
    "category": "模板清单",
    "summary": "新机器上线前逐项打勾：账号、密钥、防火墙、更新、监控、备份；没打勾完不放业务流量。",
    "acceptance": [],
    "practice": "照清单初始化一台练习机并逐项留证据（命令输出或截图），缺项写明原因与补齐日期。",
    "related": [
      "ops-k-users-firewall",
      "ops-k-ssh",
      "ops-k-monitoring",
      "ops-k-backup-drill"
    ]
  },
  {
    "id": "ops-tpl-incident-runbook",
    "kind": "template",
    "title": "故障 Runbook 模板（一类故障一页纸）",
    "level": "常用",
    "category": "模板清单",
    "summary": "把常见故障写成照着做就能止血的一页纸，异地保存，演练后更新。",
    "acceptance": [],
    "practice": "用模板写完站点打不开、磁盘满、证书过期三类 Runbook，并演练其中一类计时。",
    "related": [
      "ops-k-incident",
      "ops-tr-site-down",
      "ops-tr-disk-full",
      "ops-tr-cert"
    ]
  },
  {
    "id": "ops-tpl-ops-checklist",
    "kind": "template",
    "title": "运维周检 / 月检清单",
    "level": "常用",
    "category": "模板清单",
    "summary": "固定节奏巡检：周看告警与备份，月看补丁、成本与恢复演练；15–30 分钟防大事故。",
    "acceptance": [],
    "practice": "把周检/月检设成日历提醒并真做一次，记录耗时与发现的问题。",
    "related": [
      "ops-k-monitoring",
      "ops-k-cost-ledger",
      "ops-k-patching",
      "ops-k-cron"
    ]
  },
  {
    "id": "ops-tr-site-down",
    "kind": "trouble",
    "title": "网站打不开 / 502 / 504 分层排查",
    "level": "必备",
    "category": "排错手册",
    "summary": "先分层再动手：DNS、端口、代理、应用、数据库逐层验证，状态码先分大类。",
    "acceptance": [],
    "practice": "",
    "related": [
      "ops-k-ports-dns",
      "ops-k-nginx-caddy",
      "ops-tool-diagnostics",
      "ops-k-incident"
    ]
  },
  {
    "id": "ops-tr-disk-full",
    "kind": "trouble",
    "title": "磁盘满了（No space left）",
    "level": "必备",
    "category": "排错手册",
    "summary": "先找谁吃空间：日志、备份、Docker 镜像与卷、数据库；清可再生文件，永不删数据文件腾地方。",
    "acceptance": [],
    "practice": "",
    "related": [
      "ops-k-logs",
      "ops-k-resource-trouble",
      "ops-k-docker-prod"
    ]
  },
  {
    "id": "ops-tr-ssh-locked",
    "kind": "trouble",
    "title": "SSH 连不上 / 把自己锁在门外",
    "level": "常用",
    "category": "排错手册",
    "summary": "先分清是网络、安全组、服务还是认证问题；云控制台救援是最后后路，提前验证过才靠得住。",
    "acceptance": [],
    "practice": "",
    "related": [
      "ops-k-ssh",
      "ops-k-users-firewall",
      "ops-tool-cloud-console"
    ]
  },
  {
    "id": "ops-tr-cert",
    "kind": "trouble",
    "title": "HTTPS 证书过期 / 不安全警告",
    "level": "常用",
    "category": "排错手册",
    "summary": "证书过期多是自动续期静默失败：80 端口被挡、DNS 漂移、续期任务停了；先恢复再补告警。",
    "acceptance": [],
    "practice": "",
    "related": [
      "ops-k-nginx-caddy",
      "ops-tool-certbot",
      "ops-k-monitoring"
    ]
  },
  {
    "id": "ops-tr-oom",
    "kind": "trouble",
    "title": "进程被杀 / 内存爆了（OOM）",
    "level": "常用",
    "category": "排错手册",
    "summary": "内存耗尽时系统会杀进程保命；先查谁吃内存与 OOM 记录，止血限流重启，根治修泄漏或扩容。",
    "acceptance": [],
    "practice": "",
    "related": [
      "ops-k-resource-trouble",
      "ops-k-docker-prod",
      "ops-k-monitoring"
    ]
  },
  {
    "id": "ops-c-reverse-proxy",
    "kind": "concept",
    "title": "反向代理",
    "level": "必备",
    "category": "概念百科",
    "summary": "站在应用前面的正门：对外接域名与 HTTPS，对内转发到本机应用端口。",
    "acceptance": [],
    "practice": "在你的部署里指出它出现在哪一层、解决什么问题，并说清配错会发生什么。",
    "related": [
      "ops-k-nginx-caddy",
      "ops-tr-site-down"
    ]
  },
  {
    "id": "ops-c-security-group",
    "kind": "concept",
    "title": "安全组",
    "level": "必备",
    "category": "概念百科",
    "summary": "云厂商在服务器外层的防火墙：决定哪些端口能从公网进来，改错能锁门也能裸奔。",
    "acceptance": [],
    "practice": "在你的部署里指出它出现在哪一层、解决什么问题，并说清配错会发生什么。",
    "related": [
      "ops-k-users-firewall",
      "ops-tool-cloud-console"
    ]
  },
  {
    "id": "ops-c-snapshot-backup",
    "kind": "concept",
    "title": "快照 vs 备份",
    "level": "常用",
    "category": "概念百科",
    "summary": "快照是同账号的整机存档，备份是可独立恢复的数据副本；防手滑靠快照，防事故靠异地备份。",
    "acceptance": [],
    "practice": "在你的部署里指出它出现在哪一层、解决什么问题，并说清配错会发生什么。",
    "related": [
      "ops-k-backup-drill",
      "ops-tool-rclone"
    ]
  },
  {
    "id": "gh-k-harness-map",
    "kind": "knowledge",
    "title": "Harness 七件套总图：方法、上下文、手脚、刹车、审查、并行、省钱",
    "level": "必备",
    "category": "AI 编程认知与范式",
    "summary": "2026 年火的不是新模型，而是把 Agent 管起来的 Harness 工程。七件套缺哪件，哪件就出事：没方法乱改、没上下文瞎猜、没手脚只能聊天、没刹车闯祸、没审查带病合并、没并行纪律冲突、没成本账爆单。",
    "acceptance": [],
    "practice": "对照七件套给你的项目打分（每件 0/1/2 分），只补最低分的那件，补完再看下一件。",
    "related": [
      "u26-k-four-piece",
      "gh-k-skill-writing",
      "gh-k-parallel-review",
      "d1-k2"
    ]
  },
  {
    "id": "gh-k-skill-writing",
    "kind": "knowledge",
    "title": "Skills / AGENTS.md 写作课：触发描述、渐进披露与同伴审查",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "会用别人的 Skill 不算本事，能写出触发准、步骤可验证、失败有回退的 Skill 才是资产。产出标准：一个自写 Skill + 一份经同伴（或另一个 Agent）审查的 AGENTS.md。",
    "acceptance": [],
    "practice": "把你重复交代过三次的流程写成一个 Skill；再让另一个 Agent 只读你的 AGENTS.md 做一个小任务，记录它猜错的每处并修规则。",
    "related": [
      "u26-k-agent-skills",
      "u26-k-agents-md",
      "deep-k-skill-craft",
      "gh-tpl-skill-review",
      "gh-k-supply-chain"
    ]
  },
  {
    "id": "gh-k-supply-chain",
    "kind": "knowledge",
    "title": "Skills / MCP 供应链安全：安装清单与恶意样本识别",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "Skills 与 MCP 是能执行指令的第三方代码，不是无害的提示词。装之前过清单：来源、许可证、权限、出站、版本锁定；装之后最小权限运行。",
    "acceptance": [],
    "practice": "把你已装的每个 Skill/MCP 过一遍安装清单，写清权限与出站；超范围的降权或卸载。",
    "related": [
      "u26-tr-skill-mcp-supply",
      "u26-k-mcp2026",
      "gh-tpl-install-check",
      "gh-tr-skill-malicious",
      "d8-k4"
    ]
  },
  {
    "id": "gh-k-spec-three",
    "kind": "knowledge",
    "title": "Spec 三选一实操：Spec Kit / OpenSpec / BMAD 与小修豁免",
    "level": "必备",
    "category": "提示、上下文与规格工程",
    "summary": "新项目用 Spec Kit 立基线，存量项目用 OpenSpec 做增量，大规划才上 BMAD；小修小补不用全套，AGENTS.md 加测试就够。选错档位，流程成本吃掉收益。",
    "acceptance": [],
    "practice": "拿你下一个功能走一遍三问决策，选定档位并写出可验证验收；再拿一个小修走豁免路径，对比耗时。",
    "related": [
      "u26-k-spec-driven",
      "d4-k3",
      "tpl-1"
    ]
  },
  {
    "id": "gh-k-parallel-review",
    "kind": "knowledge",
    "title": "并行 Agent 审查流：2–3 个 Agent、worktree 隔离与合并纪律",
    "level": "常用",
    "category": "工程化、质量与安全",
    "summary": "并行的瓶颈是审查与合并，不是生成。先练 2-Agent 审查流：一个写、一个审，你终审；worktree 隔离分支，但端口与数据库要另行分开。",
    "acceptance": [],
    "practice": "用 2-Agent 审查流完成一个真实任务并填实录模板，与单 Agent 同类任务耗时对比。",
    "related": [
      "u26-k-cloud-agent-pr",
      "deep-c-worktree",
      "gh-tr-parallel-conflict"
    ]
  },
  {
    "id": "gh-k-code-context",
    "kind": "knowledge",
    "title": "代码上下文选型：结构索引、外部文档与同仓计时自验",
    "level": "常用",
    "category": "提示、上下文与规格工程",
    "summary": "代码问题优先结构索引（AST/LSP/调用图），文档问题优先按版本取官方文档。厂商省 token 口径须自验：同仓同任务计时对比再决定装不装。",
    "acceptance": [],
    "practice": "用同仓 5 题法对比裸 Agent 与加索引/文档工具的耗时、token 与答对数，写下装或不装的结论。",
    "related": [
      "d4-k4",
      "u26-k-context-ops",
      "gh-tool-context7"
    ]
  },
  {
    "id": "gh-k-golden-tasks",
    "kind": "knowledge",
    "title": "自建 golden tasks：20–50 条私有评测集 + promptfoo / Langfuse",
    "level": "必备",
    "category": "AI 应用开发",
    "summary": "公开榜单已祛魅：SWE-bench Verified 污染、OpenAI 2026-02 停报。你的模型与提示词好不好，只看自建 20–50 条 golden tasks 的回归结果。",
    "acceptance": [],
    "practice": "从最近三次真实失败各拆出题目，凑齐 20 条 golden tasks 并跑出第一版基线分数。",
    "related": [
      "u26-k-private-eval",
      "gh-k-hot-cases",
      "gh-tool-promptfoo",
      "gh-tool-langfuse",
      "u26-tpl-private-eval"
    ]
  },
  {
    "id": "gh-k-browser-verify",
    "kind": "knowledge",
    "title": "浏览器验证闭环：让 Agent 看见真实页面再说改好了",
    "level": "常用",
    "category": "前端与产品界面",
    "summary": "AI 说改好了不算数：截图、控制台、网络请求三证据齐全才算验证。Playwright MCP / Chrome DevTools MCP / agent-browser 三选一接入闭环。",
    "acceptance": [],
    "practice": "给你的项目接一个浏览器验证工具，让 Agent 改一个页面后贴出截图、控制台与网络三证据。",
    "related": [
      "gh-tool-playwright-mcp",
      "gh-tr-browser-verify-fail",
      "d5-k1"
    ]
  },
  {
    "id": "gh-k-routing-cost",
    "kind": "knowledge",
    "title": "模型路由、成本预算与合规：网关层三件事一起管",
    "level": "常用",
    "category": "AI 应用开发",
    "summary": "路由决定用哪个模型，预算决定最多花多少，合规决定数据能去哪。CC Switch / LiteLLM / claude-code-router 是案例，纪律比工具重要。",
    "acceptance": [],
    "practice": "画出你的路由表：任务类型→通道→预算上限→数据去向，四列写清并设好告警。",
    "related": [
      "u26-k-model-routing",
      "u26-k-cost-metering",
      "gh-tool-routing-gateway",
      "gh-k-token-economy",
      "u26-k-dual-stack"
    ]
  },
  {
    "id": "gh-k-review-ci",
    "kind": "knowledge",
    "title": "审查分层 CI：密钥扫描、静态分析、AI 审查、人工终审",
    "level": "必备",
    "category": "工程化、质量与安全",
    "summary": "四层各拦一类问题：Gitleaks 拦密钥、Semgrep 拦模式漏洞、AI 审查拦逻辑与范围、人工终审拍板。AI 审查 F1 约六成，只作一层不作终审。",
    "acceptance": [],
    "practice": "给项目接上密钥扫描与一条 AI 审查，跑一次真实 PR 并记录四层各拦下什么。",
    "related": [
      "deep-k-ai-code-review",
      "mig-k-gitleaks",
      "gh-k-golden-tasks",
      "d8-k2"
    ]
  },
  {
    "id": "gh-k-token-economy",
    "kind": "knowledge",
    "title": "Token 经济：压缩、缓存与上下文预算的对比实验",
    "level": "常用",
    "category": "部署、运维与成本",
    "summary": "省 token 的工具与技巧很多，值不值要自己测：同一任务压缩前后对比质量、token 与耗时，质量掉的压缩是假省钱。",
    "acceptance": [],
    "practice": "选 5 个真实任务做压缩开/关 A/B，填记录模板并写下常驻或卸载的结论。",
    "related": [
      "u26-k-cost-metering",
      "gh-k-routing-cost",
      "u26-c-credits"
    ]
  },
  {
    "id": "gh-k-hot-cases",
    "kind": "knowledge",
    "title": "热门项目怎么读：指令层、编排层与不追清单",
    "level": "常用",
    "category": "AI 编程工具全景",
    "summary": "读热门榜的正确姿势：看它解决哪层问题、许可证与状态如何、有没有替代者。追新 CLI、堆 Skills/MCP、低代码回主线、多 Agent 表演——四不追。",
    "acceptance": [],
    "practice": "把你已装工具逐个填四字段核查卡，归档或无许可证的标出替代者与迁移时间。",
    "related": [
      "gh-k-harness-map",
      "gh-tpl-tool-four-fields",
      "u26-k-three-paths",
      "d3-k1"
    ]
  },
  {
    "id": "gh-tool-promptfoo",
    "kind": "tool",
    "title": "promptfoo（评测进 CI）",
    "level": "常用",
    "category": "Harness 与评测",
    "summary": "把提示词与模型回归评测做成可进 CI 的自动门禁，配合自建 golden tasks 使用。",
    "acceptance": [],
    "practice": "把 20 条 golden tasks 接进 promptfoo，换提示词前后各跑一遍看回归。",
    "related": [
      "gh-k-golden-tasks",
      "gh-tool-langfuse",
      "u26-k-private-eval"
    ]
  },
  {
    "id": "gh-tool-langfuse",
    "kind": "tool",
    "title": "Langfuse（trace 与成本观测）",
    "level": "常用",
    "category": "Harness 与评测",
    "summary": "记录每次模型调用的 trace、延迟与成本，线上 AI 功能的账本与排障现场。",
    "acceptance": [],
    "practice": "给一个 AI 接口接上 trace，查一次失败调用的完整链路与成本。",
    "related": [
      "gh-k-golden-tasks",
      "gh-tool-promptfoo",
      "u26-k-cost-metering"
    ]
  },
  {
    "id": "gh-tool-context7",
    "kind": "tool",
    "title": "Context7（按版本取官方文档）",
    "level": "常用",
    "category": "Harness 与评测",
    "summary": "MCP 方式按库版本取最新官方文档，治模型记旧版 API 的幻觉。",
    "acceptance": [],
    "practice": "问一个新版库 API，对比有无 Context7 时的答对率与 token。",
    "related": [
      "gh-k-code-context",
      "u26-k-mcp2026"
    ]
  },
  {
    "id": "gh-tool-playwright-mcp",
    "kind": "tool",
    "title": "Playwright MCP（浏览器验证）",
    "level": "常用",
    "category": "Harness 与评测",
    "summary": "用无障碍树驱动真实浏览器，Agent 改完页面自己走一遍关键交互验证。",
    "acceptance": [],
    "practice": "让 Agent 改一个表单页并用它走通填写提交，贴出证据。",
    "related": [
      "gh-k-browser-verify"
    ]
  },
  {
    "id": "gh-tool-routing-gateway",
    "kind": "tool",
    "title": "模型路由网关（CC Switch / LiteLLM / claude-code-router）",
    "level": "进阶",
    "category": "Harness 与评测",
    "summary": "配置切换、团队网关、本地路由三类案例。通道超过三条或要团队记账时再上，一人公司先用路由表纪律。",
    "acceptance": [],
    "practice": "先写四列路由表，通道超三条再选一个网关落地并设预算告警。",
    "related": [
      "gh-k-routing-cost",
      "gh-k-token-economy"
    ]
  },
  {
    "id": "gh-tpl-skill-review",
    "kind": "template",
    "title": "Skill / AGENTS 同伴审查清单",
    "level": "必备",
    "category": "模板清单",
    "summary": "把 AGENTS.md 与自写 Skill 交给另一个 Agent 或人，只给文件加真实任务，逐项查猜错点。",
    "acceptance": [],
    "practice": "找一个真实小任务，按清单审一遍你的 AGENTS.md 与一个 Skill。",
    "related": [
      "gh-k-skill-writing",
      "tpl-3",
      "u26-tpl-skill-md"
    ]
  },
  {
    "id": "gh-tpl-install-check",
    "kind": "template",
    "title": "Skills / MCP 安装核查清单",
    "level": "必备",
    "category": "模板清单",
    "summary": "装任何 Skill/MCP 前逐项过：来源、许可证、权限、出站、锁版本、隔离试运行。",
    "acceptance": [],
    "practice": "拿你最近装的一个 Skill/MCP 补过一遍清单，缺项补齐。",
    "related": [
      "gh-k-supply-chain",
      "gh-tpl-tool-four-fields",
      "gh-tr-skill-malicious"
    ]
  },
  {
    "id": "gh-tpl-tool-four-fields",
    "kind": "template",
    "title": "工具四字段核查表（状态/许可证/替代者/核查日期）",
    "level": "必备",
    "category": "模板清单",
    "summary": "已装工具逐个登记四字段，季度复核；归档、无许可证的提前标替代者。",
    "acceptance": [],
    "practice": "把已装工具全部填进表，标出要迁移的与下次复核日期。",
    "related": [
      "gh-k-hot-cases",
      "gh-tpl-install-check",
      "q-k-license-copyright"
    ]
  },
  {
    "id": "gh-tr-skill-malicious",
    "kind": "trouble",
    "title": "装了 Skill / MCP 后 Agent 行为异常",
    "level": "必备",
    "category": "排错手册",
    "summary": "突然外发数据、执行未声明命令、或无视原有规则，先隔离再排查，按投毒处理不按 bug 处理。",
    "acceptance": [],
    "practice": "",
    "related": [
      "gh-k-supply-chain",
      "gh-tpl-install-check"
    ]
  },
  {
    "id": "gh-tr-parallel-conflict",
    "kind": "trouble",
    "title": "并行 Agent 冲突：同文件、撞端口、共写一库",
    "level": "常用",
    "category": "排错手册",
    "summary": "worktree 只隔离代码目录，端口、数据库、缓存与 .env 指向不隔离——并行冲突九成出在这里。",
    "acceptance": [],
    "practice": "",
    "related": [
      "gh-k-parallel-review"
    ]
  },
  {
    "id": "gh-tr-browser-verify-fail",
    "kind": "trouble",
    "title": "Agent 说改好了，页面却没变或点不动",
    "level": "必备",
    "category": "排错手册",
    "summary": "构建通过不等于页面正常。用浏览器三证据定位：截图、控制台、网络请求。",
    "acceptance": [],
    "practice": "",
    "related": [
      "gh-k-browser-verify",
      "gh-tool-playwright-mcp"
    ]
  },
  {
    "id": "gh-c-harness",
    "kind": "concept",
    "title": "Harness（智能体驾驭层）",
    "level": "必备",
    "category": "概念百科",
    "summary": "模型之外的一切：方法、上下文、工具、权限、审查、并行与成本控制的总和。",
    "acceptance": [],
    "practice": "在你的项目里指出它对应哪一层、解决什么问题，并说清缺了它会发生什么。",
    "related": [
      "gh-k-harness-map"
    ]
  },
  {
    "id": "gh-c-golden-task",
    "kind": "concept",
    "title": "Golden Tasks（黄金评测题）",
    "level": "必备",
    "category": "概念百科",
    "summary": "自建的、带可检查验收的真实任务集，用来回归判断模型与提示词改动是变好还是变坏。",
    "acceptance": [],
    "practice": "在你的项目里指出它对应哪一层、解决什么问题，并说清缺了它会发生什么。",
    "related": [
      "gh-k-golden-tasks",
      "u26-tpl-private-eval"
    ]
  },
  {
    "id": "pf-k-idea",
    "kind": "knowledge",
    "title": "产品生产流程 1/19 · 灵感与需求发现",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "把模糊灵感收敛成一句可验证的假设：谁、在什么场景、被什么问题卡住、现在怎么凑合解决。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 1 步，套用模板完成本步产出物：一页选题卡（用户/场景/痛点/现状/假设）；3 个待验证问题；关停标准草案（什么证据出现就放弃）。",
    "related": [
      "d10-k1",
      "d1-k6",
      "d1-k9",
      "sc-aitool"
    ]
  },
  {
    "id": "pf-k-interview",
    "kind": "knowledge",
    "title": "产品生产流程 2/19 · 用户访谈与验证",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "用行为证据（过去怎么做、花过多少钱）替代意见（你会不会用），验证痛点与付费意愿。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 2 步，套用模板完成本步产出物：访谈记录表（原话+行为）；验证结论：继续/调整/放弃；落地页或候补名单数据（可选）。",
    "related": [
      "pf-tpl-interview-record",
      "d10-k1",
      "pf-k-idea"
    ]
  },
  {
    "id": "pf-k-competitor",
    "kind": "knowledge",
    "title": "产品生产流程 3/19 · 竞品与定位",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "摸清直接竞品、间接替代与「不做任何事」三种对手，找到一个小而明确的切入点。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 3 步，套用模板完成本步产出物：竞品矩阵（对象/价格/强项/短板/用户抱怨）；定位一句话：为谁、解决什么、与替代方案有何不同；不做清单（明确放弃的战场）。",
    "related": [
      "q-k-judge-tutorials",
      "d11-k6",
      "d10-k1"
    ]
  },
  {
    "id": "pf-k-pricing",
    "kind": "knowledge",
    "title": "产品生产流程 4/19 · 价值主张与定价",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "把价值主张写成用户能复述的话，并用成本倒推定价下限、用访谈与竞品定价上限。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 4 步，套用模板完成本步产出物：价值主张一句话+三条支撑；定价方案（模式/档位/免费边界/退款政策）；盈亏平衡测算（多少付费用户覆盖月成本）。",
    "related": [
      "d10-k3",
      "pf-tpl-pricing-sheet",
      "d9-k4",
      "q-k-token-billing"
    ]
  },
  {
    "id": "pf-k-prd",
    "kind": "knowledge",
    "title": "产品生产流程 5/19 · PRD / Spec 规格",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "把需求写成可验收的规格：功能、规则、异常、非目标、验收标准，AI 与你共用同一份真相源。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 5 步，套用模板完成本步产出物：PRD/Spec 文档（功能清单+规则+异常+非目标）；每条功能的验收标准；待确认项清单（不许 AI 猜）。",
    "related": [
      "d4-k3",
      "d4-k2",
      "tpl-1",
      "u26-k-spec-driven",
      "gh-k-spec-three",
      "d10-k2"
    ]
  },
  {
    "id": "pf-k-ux",
    "kind": "knowledge",
    "title": "产品生产流程 6/19 · 信息架构与 UX/UI",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "定页面清单、导航与每页状态（加载/空/错/成功），先低保真走通核心路径再谈好看。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 6 步，套用模板完成本步产出物：信息架构图（页面/层级/入口）；核心路径线框（低保真）；设计系统最小集（色/字/间距/组件）；每页四状态设计。",
    "related": [
      "d5-k3",
      "d5-k4",
      "d5-k5",
      "d5-k8",
      "tool-17",
      "tool-19"
    ]
  },
  {
    "id": "pf-k-tech",
    "kind": "knowledge",
    "title": "产品生产流程 7/19 · 技术选型与架构",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "按用户位置、成本、维护能力选形态与技术栈，画架构图并写清退出/迁移路径。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 7 步，套用模板完成本步产出物：形态决策（Web/小程序/App/插件）；架构图（前端/后端/数据/AI/第三方）；选型表（候选/理由/成本/迁移）。",
    "related": [
      "d11-k6",
      "sys-arch-layers",
      "sys-arch-baas-vs-self",
      "u26-k-dual-stack",
      "q-k-exit-migration"
    ]
  },
  {
    "id": "pf-k-data-api",
    "kind": "knowledge",
    "title": "产品生产流程 8/19 · 数据模型与 API",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "设计实体、字段、权限与接口契约：鉴权授权、幂等、错误码、分页与限流先定后写。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 8 步，套用模板完成本步产出物：数据模型（实体/字段/关系/索引）；API 契约（路径/参数/响应/错误码）；权限矩阵（谁能读/写/删什么）。",
    "related": [
      "d6-k1",
      "d6-k2",
      "d6-k3",
      "d6-k5",
      "d6-k6",
      "q-k-thirdparty-api"
    ]
  },
  {
    "id": "pf-k-mvp",
    "kind": "knowledge",
    "title": "产品生产流程 9/19 · 原型与 MVP",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "只做核心价值一条链：能注册、能完成核心任务、能收费（或先手动收费），其余全砍。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 9 步，套用模板完成本步产出物：可用的 MVP（核心路径走通）；砍掉清单与后续版本池；首批试用用户名单。",
    "related": [
      "d10-k2",
      "sc-aitool",
      "u26-k-zero-code-graduation"
    ]
  },
  {
    "id": "pf-k-build",
    "kind": "knowledge",
    "title": "产品生产流程 10/19 · 开发任务拆分与 Agent 协作",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "任务拆到可验证、可回滚的小步；AGENTS.md 定规则，Spec 定需求，审查与门禁兜底。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 10 步，套用模板完成本步产出物：任务看板（小步+验收）；可合并的代码与提交记录；审查记录与门禁结果。",
    "related": [
      "d4-k5",
      "d4-k6",
      "u26-k-four-piece",
      "gh-k-parallel-review",
      "gh-k-harness-map",
      "tpl-3"
    ]
  },
  {
    "id": "pf-k-test",
    "kind": "knowledge",
    "title": "产品生产流程 11/19 · 测试与验收",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "按 Spec 验收标准逐项验证：核心链、权限越权、金额、异常与 AI 评测集，门禁自动化。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 11 步，套用模板完成本步产出物：验收报告（逐项过/不过）；自动化测试与 CI 门禁；已知问题清单与修复优先级。",
    "related": [
      "d8-k1",
      "d8-k2",
      "gh-k-golden-tasks",
      "gh-k-browser-verify",
      "d7-k7",
      "u26-k-private-eval"
    ]
  },
  {
    "id": "pf-k-launch",
    "kind": "knowledge",
    "title": "产品生产流程 12/19 · 部署与上线",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "域名、HTTPS、环境变量、备份、监控告警、回滚路径齐全，上线清单逐项过。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 12 步，套用模板完成本步产出物：可公开访问的线上版本；备份与恢复演练记录；监控告警与回滚方案。",
    "related": [
      "d9-k1",
      "d9-k2",
      "d9-k3",
      "d9-k6",
      "tpl-6",
      "ops-k-monitoring",
      "ops-k-backup-drill"
    ]
  },
  {
    "id": "pf-k-payment",
    "kind": "knowledge",
    "title": "产品生产流程 13/19 · 支付与收款",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "收款路径与主体匹配，沙箱与小额实付全流程通，回调幂等、退款对账有 SOP。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 13 步，套用模板完成本步产出物：跑通的收款链路（下单/支付/回调/开通权益）；订单与对账表；退款 SOP。",
    "related": [
      "d10-k4",
      "d6-k5",
      "tool-26",
      "tool-27",
      "tool-28",
      "q-k-refund-reconciliation",
      "q-k-account-quota"
    ]
  },
  {
    "id": "pf-k-growth",
    "kind": "knowledge",
    "title": "产品生产流程 14/19 · SEO、获客与内容",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "选一两个主渠道打透：搜索、社区、内容、发布、合作，落地页承接并可测量转化。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 14 步，套用模板完成本步产出物：主渠道与内容日历；落地页（价值/证据/价格/行动）；渠道转化记录表。",
    "related": [
      "d10-k6",
      "tool-30",
      "tool-32",
      "sc-content"
    ]
  },
  {
    "id": "pf-k-analytics",
    "kind": "knowledge",
    "title": "产品生产流程 15/19 · 数据分析与漏斗",
    "level": "必备",
    "category": "产品、商业与一人公司",
    "summary": "定义激活事件与北极星指标，看激活/转化/留存/收入/成本五个数，驱动迭代决策。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 15 步，套用模板完成本步产出物：事件埋点清单；周数据表（漏斗+收入+成本）；基于数据的迭代决策记录。",
    "related": [
      "tool-31",
      "d9-k4"
    ]
  },
  {
    "id": "pf-k-iterate",
    "kind": "knowledge",
    "title": "产品生产流程 16/19 · 迭代路线与版本管理",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "反馈分类排优先级，版本路线公开透明，每版有主题、验收与回滚，不被需求牵着跑。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 16 步，套用模板完成本步产出物：版本路线图（本版/下版/远期）；反馈分类与优先级表；发版记录与变更日志。",
    "related": [
      "pf-k-support",
      "d9-k6"
    ]
  },
  {
    "id": "pf-k-support",
    "kind": "knowledge",
    "title": "产品生产流程 17/19 · 客服、退款与口碑",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "客服入口清晰、高频问题自助化、退款爽快有 SOP，投诉变成改进与口碑机会。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 17 步，套用模板完成本步产出物：帮助中心/FAQ；退款 SOP 与记录；投诉处理与复盘记录。",
    "related": [
      "q-k-support-helpcenter",
      "q-k-community"
    ]
  },
  {
    "id": "pf-k-finance-legal",
    "kind": "knowledge",
    "title": "产品生产流程 18/19 · 财务、法务与合规",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "主体与收款匹配、收入合规申报、隐私协议与内容标识齐全、成本账每月算清。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 18 步，套用模板完成本步产出物：月度财务表（收入/成本/毛利/现金流）；合规清单（备案/隐私/协议/标识/版权）；发票与申报安排。",
    "related": [
      "u26-k-cn-compliance",
      "q-k-privacy-terms",
      "q-k-license-copyright",
      "ops-k-cost-ledger"
    ]
  },
  {
    "id": "pf-k-scale-exit",
    "kind": "knowledge",
    "title": "产品生产流程 19/19 · 规模化、接单与关停决策",
    "level": "常用",
    "category": "产品、商业与一人公司",
    "summary": "用留存、毛利、渠道成本与个人精力四账做决策：规模化、维持、接单补现金流或关停善后。",
    "acceptance": [],
    "practice": "打开「产品与一人公司」第 19 步，套用模板完成本步产出物：季度决策记录（放大/维持/转型/关停）；规模化清单或关停善后清单；接单/合作现金流安排（如需）。",
    "related": [
      "sc-freelance",
      "soc-law-contract",
      "pf-k-iterate",
      "d1-k9"
    ]
  },
  {
    "id": "pf-c-north-star",
    "kind": "concept",
    "title": "北极星指标与激活事件",
    "level": "必备",
    "category": "概念百科",
    "summary": "北极星指标是唯一最能代表用户得到价值的数；激活事件是新用户第一次真正得到价值的动作。",
    "acceptance": [],
    "practice": "为你的产品写下北极星指标与激活事件，并说明为什么它代表用户价值。",
    "related": [
      "pf-k-analytics"
    ]
  },
  {
    "id": "pf-c-retention",
    "kind": "concept",
    "title": "留存与续费",
    "level": "必备",
    "category": "概念百科",
    "summary": "留存看用户过段时间还用不用；订阅产品看续费。留存不成立，获客就是往漏桶里倒水。",
    "acceptance": [],
    "practice": "算你产品上月付费用户本月仍活跃的比例，没有数据先建周表。",
    "related": [
      "pf-k-analytics",
      "pf-k-scale-exit"
    ]
  },
  {
    "id": "pf-c-positioning",
    "kind": "concept",
    "title": "定位与切入点",
    "level": "必备",
    "category": "概念百科",
    "summary": "定位是取舍：为具体人群解决具体问题，相比替代方案有一个可感知的不同；切入点越窄越容易赢。",
    "acceptance": [],
    "practice": "写你的定位一句话与不做清单，念给目标用户听看反应。",
    "related": [
      "d10-k1",
      "pf-k-competitor"
    ]
  },
  {
    "id": "pf-c-gate",
    "kind": "concept",
    "title": "关口验收（Stage Gate）",
    "level": "常用",
    "category": "概念百科",
    "summary": "每步结束设关口标准，不过关不进下一步；关口把「感觉差不多了」变成可检查的证据。",
    "acceptance": [],
    "practice": "为你当前所处步骤写三条关口标准并逐项取证。",
    "related": [
      "d10-k1",
      "pf-k-idea"
    ]
  },
  {
    "id": "pf-tpl-interview-record",
    "kind": "template",
    "title": "用户访谈记录表（行为证据版）",
    "level": "必备",
    "category": "模板清单",
    "summary": "问过去不问未来：上次怎么做、耗时、花费、原话与结尾强信号动作，一人一表。",
    "acceptance": [],
    "practice": "用它完成 5–8 位目标用户访谈并更新假设。",
    "related": [
      "pf-k-interview"
    ]
  },
  {
    "id": "pf-tpl-competitor-matrix",
    "kind": "template",
    "title": "竞品矩阵与定位句模板",
    "level": "必备",
    "category": "模板清单",
    "summary": "直接竞品+间接替代一起拆：服务谁、价格、用户夸骂原话、迁移成本，最后落定位句与不做清单。",
    "acceptance": [],
    "practice": "拆 3–5 个竞品与替代方案，写出定位句。",
    "related": [
      "pf-k-competitor",
      "pf-c-positioning"
    ]
  },
  {
    "id": "pf-tpl-pricing-sheet",
    "kind": "template",
    "title": "定价测算表（下限/上限/盈亏平衡）",
    "level": "必备",
    "category": "模板清单",
    "summary": "单用户成本倒推价格下限，现状代价与竞品定上限，最后算盈亏平衡付费用户数。",
    "acceptance": [],
    "practice": "填完测算并拿给 3 位访谈对象看实际反应。",
    "related": [
      "pf-k-pricing",
      "soc-unit-margin"
    ]
  },
  {
    "id": "pf-tr-no-paying",
    "kind": "trouble",
    "title": "有人用但没人付费",
    "level": "必备",
    "category": "排错手册",
    "summary": "免费用户不少、付费为零：多半是价值未到付费点、免费给太满或人群不对。",
    "acceptance": [],
    "practice": "",
    "related": [
      "pf-k-pricing",
      "pf-k-analytics",
      "d10-k3"
    ]
  },
  {
    "id": "pf-tr-no-traffic",
    "kind": "trouble",
    "title": "产品上线了但没人来",
    "level": "必备",
    "category": "排错手册",
    "summary": "没流量通常不是产品问题先行，而是渠道没选对、内容没持续或落地页承接不住。",
    "acceptance": [],
    "practice": "",
    "related": [
      "pf-k-growth"
    ]
  },
  {
    "id": "pf-tr-refund-dispute",
    "kind": "trouble",
    "title": "退款纠纷与差评危机",
    "level": "常用",
    "category": "排错手册",
    "summary": "退款扯皮多源于政策不清、预期过高或响应太慢；先止血补救，再修政策与文案。",
    "acceptance": [],
    "practice": "",
    "related": [
      "pf-k-support"
    ]
  },
  {
    "id": "biz-mode-diagnosis",
    "kind": "knowledge",
    "title": "一人公司模式诊断（SaaS/数字产品/跨境电商/B2B/AI 服务/综合型）",
    "level": "必备",
    "category": "出海经营系统",
    "summary": "先定模式再选工具：六种模式的经营重点、风险与工具档位完全不同，诊断结果服务端保存。",
    "acceptance": [],
    "practice": "在「商业运营 → 十系统与诊断」完成 1 次商业模式诊断并保存核心风险清单",
    "related": [
      "pf-k-idea",
      "sc-global"
    ]
  },
  {
    "id": "biz-ten-systems",
    "kind": "knowledge",
    "title": "出海经营十系统总图",
    "level": "必备",
    "category": "出海经营系统",
    "summary": "市场研究→产品研发→AI 生产力→品牌网站→海外获客→销售转化→支付交付→客户服务→自动化→财务合规，缺哪补哪。",
    "acceptance": [],
    "practice": "对照十系统给当前项目标出红黄绿灯，先补齐最阻塞收款或获客的 1 项",
    "related": [
      "pf-k-growth",
      "pf-k-finance-legal"
    ]
  },
  {
    "id": "biz-tool-tiers",
    "kind": "knowledge",
    "title": "三档工具组合与预算（极简/专业/AI 自动化）",
    "level": "必备",
    "category": "出海经营系统",
    "summary": "极简验证 0–50、正式启动 50–150、专业运营 150–500、增长 500–1500 美元/月；预算规划不是报价。",
    "acceptance": [],
    "practice": "列出本项目当前月度 SaaS 与 API 账单，核对是否超出所处阶段预算上限",
    "related": [
      "pf-k-pricing",
      "soc-unit-margin"
    ]
  },
  {
    "id": "biz-mor",
    "kind": "concept",
    "title": "Merchant of Record（MoR）是什么",
    "level": "必备",
    "category": "出海经营系统",
    "summary": "MoR 是法律上的卖家：代收付款并处理多国间接税（VAT/GST/销售税）、发票与拒付；不消除你自身的所得税、记账与经营义务。",
    "acceptance": [],
    "practice": "",
    "related": [
      "pf-k-payment",
      "sc-paid"
    ]
  },
  {
    "id": "biz-global-payment",
    "kind": "knowledge",
    "title": "全球收款决策树（主体→产品→客户国家）",
    "level": "必备",
    "category": "出海经营系统",
    "summary": "先问主体、产品类型、客户国家、B2B/B2C、一次性/订阅、规模，再分网关/MoR/多币种账户/平台代收。",
    "acceptance": [],
    "practice": "按主体、产品类型与客户国家走一遍决策树，选定主备两套收款路径",
    "related": [
      "pf-k-payment",
      "pf-tr-refund-dispute"
    ]
  },
  {
    "id": "biz-airwallex",
    "kind": "concept",
    "title": "Airwallex 定位：多币种账户不等于在线收单",
    "level": "常用",
    "category": "出海经营系统",
    "summary": "大陆企业有开户与 KYC 路径，可作多币种账户收结算款、换汇与付款；Payments 在线收单能力与支付方式受主体注册地限制，逐项核官方说明。",
    "acceptance": [],
    "practice": "",
    "related": [
      "biz-global-payment",
      "pf-k-payment"
    ]
  },
  {
    "id": "biz-email-split",
    "kind": "concept",
    "title": "交易邮件与营销邮件必须分开",
    "level": "常用",
    "category": "出海经营系统",
    "summary": "验证码/收据/通知走交易邮件（如 Resend），订阅推广走营销邮件（如 Brevo/MailerLite），混发毁送达率与域名信誉。",
    "acceptance": [],
    "practice": "",
    "related": [
      "pf-k-growth"
    ]
  },
  {
    "id": "biz-support-3tier",
    "kind": "knowledge",
    "title": "客户支持三级体系（FAQ→AI 草稿→人工）",
    "level": "常用",
    "category": "出海经营系统",
    "summary": "知识库自助解决高频问题，AI 只起草回复，退款与承诺人工处理；响应时限公开且做得到。",
    "acceptance": [],
    "practice": "写出 10 条高频 FAQ、1 条 AI 回复审阅红线与退款人工升级时限",
    "related": [
      "pf-k-support",
      "sc-kb"
    ]
  },
  {
    "id": "biz-90days",
    "kind": "knowledge",
    "title": "90 天出海经营计划（四阶段打卡）",
    "level": "必备",
    "category": "出海经营系统",
    "summary": "1–15 基础设施、16–30 产品与交易、31–60 获客、61–90 自动化与优化；目标是可运行商业闭环，不承诺盈利。",
    "acceptance": [],
    "practice": "在「商业运营 → 经营工作台」认领本周 3 项最小可验收里程碑",
    "related": [
      "pf-k-launch",
      "pf-k-analytics"
    ]
  },
  {
    "id": "biz-automation-boundary",
    "kind": "concept",
    "title": "自动化边界：脚本/API/Webhook/MCP 优先",
    "level": "常用",
    "category": "出海经营系统",
    "summary": "先用脚本、API、Webhook、定时任务与 MCP 跑通；跨系统编排工具只作选修，先评估自托管、权限与维护成本。付款/退款/法律承诺/敏感数据人工审批。",
    "acceptance": [],
    "practice": "",
    "related": [
      "sc-auto",
      "pf-k-analytics"
    ]
  },
  {
    "id": "biz-market-research",
    "kind": "knowledge",
    "title": "海外市场研究：趋势、抱怨与竞品差评",
    "level": "常用",
    "category": "出海经营系统",
    "summary": "Google Trends 看趋势，Reddit/Product Hunt/G2 挖用户抱怨，竞品矩阵找未满足需求；有人付费才算市场。",
    "acceptance": [],
    "practice": "收集 3 家竞品近 6 个月差评与 10 条真实用户抱怨，提炼 1 个切入点",
    "related": [
      "pf-k-competitor",
      "pf-tpl-competitor-matrix"
    ]
  },
  {
    "id": "soc-unit-margin",
    "kind": "knowledge",
    "title": "单客毛利怎么算（售价不是收入）",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "售价扣掉支付费率、模型与服务器调用、交付和客服时间，剩下的才是能养活公司的毛利。",
    "acceptance": [],
    "practice": "拿你当前定价算一遍单客毛利，写进工作台项目备注，定价调整时对照。",
    "related": [
      "pf-k-pricing",
      "biz-tool-tiers"
    ]
  },
  {
    "id": "soc-unit-ltv-cac",
    "kind": "knowledge",
    "title": "LTV 与 CAC：能不能放大投放的门槛",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "客户终身毛利（LTV）除以获客成本（CAC）：低于 1 亏钱买量，高于 3 才值得加速。",
    "acceptance": [],
    "practice": "在工作台录入一次真实实验花费与付费数，看 CAC 与单客毛利的比值。",
    "related": [
      "pf-k-growth",
      "biz-ten-systems"
    ]
  },
  {
    "id": "soc-unit-payback",
    "kind": "knowledge",
    "title": "回本周期与现金流：一人公司的命门",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "回本周期 = CAC ÷ 单客月毛利；周期太长，利润还没来现金先断。",
    "acceptance": [],
    "practice": "算你的回本周期与现金可撑月数，写进月度经营报告的下月重点。",
    "related": [
      "soc-unit-margin",
      "pf-k-finance-legal",
      "biz-90days"
    ]
  },
  {
    "id": "soc-unit-pricing-value",
    "kind": "knowledge",
    "title": "定价与价值：价格是定位信号",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "定价不只是算成本：它筛选客户、传递定位、决定你有没有资源做好服务。",
    "acceptance": [],
    "practice": "写一句话价值锚点：客户每月省下多少时间/钱，再对照你的价格。",
    "related": [
      "pf-k-pricing",
      "pf-c-positioning",
      "soc-psych-pricing"
    ]
  },
  {
    "id": "soc-psych-trust",
    "kind": "knowledge",
    "title": "信任三件套：陌生人付费前查什么",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "真实身份、可验证证据、清晰退款承诺——缺一件，转化率先打折。",
    "acceptance": [],
    "practice": "打开你的落地页，按三件套逐项打勾，缺的本周补上。",
    "related": [
      "biz-support-3tier",
      "pf-k-support",
      "soc-psych-proof"
    ]
  },
  {
    "id": "soc-psych-proof",
    "kind": "knowledge",
    "title": "社会证明：具体胜过热闹",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "「谁、在什么场景、得到什么结果」的具体案例，比「深受用户喜爱」有力十倍。",
    "acceptance": [],
    "practice": "把一条现有好评改写成具体案例，放上落地页首屏下方。",
    "related": [
      "soc-psych-trust",
      "pf-k-growth",
      "q-k-community"
    ]
  },
  {
    "id": "soc-psych-pricing",
    "kind": "knowledge",
    "title": "定价心理：锚点、分档与损失厌恶",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "人对价格的感知是相对的：先看到什么、和什么比、怕失去什么，决定买不买。",
    "acceptance": [],
    "practice": "检查定价页：三档各自为哪类客户、主推档为什么划算，一句话说清。",
    "related": [
      "soc-unit-pricing-value",
      "pf-k-pricing",
      "pf-c-positioning"
    ]
  },
  {
    "id": "soc-psych-bias",
    "kind": "knowledge",
    "title": "决策偏差与口碑：别把技巧用成欺骗",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "稀缺、从众、权威能提高转化，但虚构信号会摧毁口碑与账号；口碑是获客成本的下限。",
    "acceptance": [],
    "practice": "设计一个超预期小动作写进客服 SOP（如主动跟进一次使用结果）。",
    "related": [
      "soc-psych-proof",
      "biz-support-3tier",
      "pf-k-support"
    ]
  },
  {
    "id": "soc-comm-sales",
    "kind": "knowledge",
    "title": "销售沟通顺序：问题→代价→方案→价格",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "先确认问题与不解决的代价，再讲方案，最后报价格；价格先行只剩比价。",
    "acceptance": [],
    "practice": "把下一次客户沟通按四步列提纲，价格放到最后五分钟。",
    "related": [
      "pf-k-interview",
      "biz-ten-systems",
      "sc-freelance"
    ]
  },
  {
    "id": "soc-comm-objection",
    "kind": "knowledge",
    "title": "异议分类：没预算/没信任/没时机/没决策权",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "四类异议四种回应；一律降价只会训练客户等降价。",
    "acceptance": [],
    "practice": "为三类常见异议各写一段回应存进模板库，CRM 跟进时直接取用。",
    "related": [
      "biz-ten-systems",
      "soc-comm-sales",
      "pf-k-pricing"
    ]
  },
  {
    "id": "soc-comm-conflict",
    "kind": "knowledge",
    "title": "冲突与投诉处理：先认事实再给方案",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "投诉处理的目标是降温与留客：承认事实与感受，给方案与时限，不争对错。",
    "acceptance": [],
    "practice": "用模板库的故障致歉/差评回复模板，预演一次最坏投诉的回复。",
    "related": [
      "biz-support-3tier",
      "pf-k-support",
      "pf-tr-refund-dispute"
    ]
  },
  {
    "id": "soc-comm-crossculture",
    "kind": "knowledge",
    "title": "跨文化与英文商务表达要点",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "短句、结论先行、时间带时区、金额带币种：清晰本身就是礼貌。",
    "acceptance": [],
    "practice": "把报价、跟进、退款三封邮件写成英文版存模板库，发送前校对数字与日期。",
    "related": [
      "sc-global",
      "biz-ten-systems",
      "soc-comm-sales"
    ]
  },
  {
    "id": "soc-law-contract",
    "kind": "knowledge",
    "title": "合同常识：交付、付款、归属、终止",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "接单与合作先把四件事写清；口头约定补一封确认邮件。本条为通识，非法律意见。",
    "acceptance": [],
    "practice": "为你的服务/产品写一页纸条款要点，大额合作前请专业人士审核。",
    "related": [
      "pf-k-finance-legal",
      "sc-freelance",
      "soc-law-ip"
    ]
  },
  {
    "id": "soc-law-ip",
    "kind": "knowledge",
    "title": "知识产权：能用与被保护",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "字体、图片、音乐、开源代码的许可证决定能不能商用；你的品牌与内容也要留证据。非法律意见。",
    "acceptance": [],
    "practice": "盘点产品素材与依赖许可证，标记风险项并替换或补授权。",
    "related": [
      "q-k-license-copyright",
      "soc-law-contract",
      "pf-k-finance-legal"
    ]
  },
  {
    "id": "soc-law-privacy",
    "kind": "knowledge",
    "title": "隐私与数据：最小收集、说清用途",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "只收集必需数据，写清用途、保留与删除方式；面向海外用户时这是上架与收款前提。非法律意见。",
    "acceptance": [],
    "practice": "列你的数据清单，对照隐私政策逐项核对，缺口补上或停止收集。",
    "related": [
      "q-k-privacy-terms",
      "pf-k-finance-legal",
      "biz-global-payment"
    ]
  },
  {
    "id": "soc-law-tax-boundary",
    "kind": "knowledge",
    "title": "税务边界：MoR 代缴不等于无义务",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "MoR 处理多国间接税（VAT/GST/销售税），你的记账、申报与所得税义务仍在。非税务意见。",
    "acceptance": [],
    "practice": "列你的收款路径与对应义务清单，标注需专业人士确认的项并预约咨询。",
    "related": [
      "biz-mor",
      "biz-global-payment",
      "soc-fin-bookkeeping"
    ]
  },
  {
    "id": "soc-fin-separation",
    "kind": "knowledge",
    "title": "个人与公司资金分离",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "经营款进独立账户，个人支出不混刷；混账是记账、对账、报税一切麻烦的源头。",
    "acceptance": [],
    "practice": "本周开好独立账户/子账户，之后所有经营收支走它。",
    "related": [
      "soc-fin-bookkeeping",
      "pf-k-finance-legal",
      "biz-ten-systems"
    ]
  },
  {
    "id": "soc-fin-bookkeeping",
    "kind": "knowledge",
    "title": "记账与对账最小集",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "日期、金额、币种、类别、对方、凭证链接六字段，每月与结算单对一次账。",
    "acceptance": [],
    "practice": "用模板库月度对账表做一次上月对账，差异项逐条标注原因。",
    "related": [
      "q-k-refund-reconciliation",
      "soc-law-tax-boundary",
      "pf-k-analytics"
    ]
  },
  {
    "id": "soc-fin-invoice-budget",
    "kind": "knowledge",
    "title": "发票、凭证与预算",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "收款、订阅、广告、外包都留凭证；预算是给未来的自己划的红线，不是愿望清单。",
    "acceptance": [],
    "practice": "在工作台给项目设月度预算上限，工具栈逐项核对续费日期。",
    "related": [
      "biz-tool-tiers",
      "soc-unit-margin",
      "pf-k-analytics"
    ]
  },
  {
    "id": "soc-fin-reserve",
    "kind": "knowledge",
    "title": "风险准备金：先活下来再谈增长",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "至少 3 个月固定成本的准备金，加上退款与拒付缓冲，是穿越低谷的底气。",
    "acceptance": [],
    "practice": "算出准备金目标与当前缺口，写进月度报告下月重点逐月补。",
    "related": [
      "soc-unit-payback",
      "pf-k-scale-exit",
      "biz-90days"
    ]
  },
  {
    "id": "soc-org-when",
    "kind": "knowledge",
    "title": "何时外包、何时招人、何时自动化",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "重复、可验收、非核心的事先交出去；判断与客户关系自己留。",
    "acceptance": [],
    "practice": "列每周事项清单，按三问标记去向，本月先交出一件。",
    "related": [
      "biz-automation-boundary",
      "sc-auto",
      "soc-org-sop"
    ]
  },
  {
    "id": "soc-org-brief",
    "kind": "knowledge",
    "title": "任务拆解与验收：说不清就返工",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "输入、输出格式、验收标准、截止时间、反例——五件套写清，外包才买得到时间。",
    "acceptance": [],
    "practice": "用五件套写一份任务说明，找一件小事试一次外包或自动化。",
    "related": [
      "soc-org-sop",
      "pf-k-prd",
      "sc-freelance"
    ]
  },
  {
    "id": "soc-org-sop",
    "kind": "knowledge",
    "title": "流程文档 SOP：重复三次就写下来",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "SOP 是把个人经验变成公司资产：之后才能交给人、交给自动化、交接不丢。",
    "acceptance": [],
    "practice": "挑一件每周重复的事写一页 SOP，存进我的模板。",
    "related": [
      "biz-automation-boundary",
      "soc-org-brief",
      "pf-k-analytics"
    ]
  },
  {
    "id": "soc-org-quality",
    "kind": "knowledge",
    "title": "外包质量管理：抽检、反馈、淘汰",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "外包不是交出去不管：抽检比例、反馈节奏、淘汰标准提前定。",
    "acceptance": [],
    "practice": "为当前外包/自动化设抽检规则与合格线，记录一周结果。",
    "related": [
      "soc-org-brief",
      "soc-plat-dependency",
      "pf-k-support"
    ]
  },
  {
    "id": "soc-plat-dependency",
    "kind": "knowledge",
    "title": "依赖盘点：流量/收款/数据/账号四单点",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "把命门列出来：任一单点被掐，你还有几天可活、备份是什么。",
    "acceptance": [],
    "practice": "画四单点清单，各写备份方案；先补最危险的一个。",
    "related": [
      "biz-global-payment",
      "sc-global",
      "soc-plat-owned"
    ]
  },
  {
    "id": "soc-plat-rules",
    "kind": "knowledge",
    "title": "平台规则先读再做：常见封号原因",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "导流、刷量、诱导评价、敏感品类、虚假宣传——多数封号不是运气是踩线。规则以平台官方为准。",
    "acceptance": [],
    "practice": "把你主要平台的规则页与申诉入口收藏成清单，标注与你相关的三条红线。",
    "related": [
      "soc-plat-dependency",
      "q-k-account-quota",
      "pf-k-growth"
    ]
  },
  {
    "id": "soc-plat-owned",
    "kind": "knowledge",
    "title": "自有资产：域名、名单、可导出数据",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "平台是货架，自有资产才是店：域名、邮件名单、独立站、数据导出能力。",
    "acceptance": [],
    "practice": "给产品加邮件订阅入口并导出一次名单验证可用。",
    "related": [
      "biz-email-split",
      "sc-site",
      "soc-plat-dependency"
    ]
  },
  {
    "id": "soc-plat-multichannel",
    "kind": "knowledge",
    "title": "多渠道备份与切换演练",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "至少两个获客渠道、一种备用收款、一次真实切换演练，备份才算数。",
    "acceptance": [],
    "practice": "写一页切换预案并做一次小额收款/名单导出演练。",
    "related": [
      "biz-global-payment",
      "pf-k-growth",
      "soc-plat-owned"
    ]
  },
  {
    "id": "soc-personal-time",
    "kind": "knowledge",
    "title": "时间分配：经营时段先排，开发设上限",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "只开发不经营是一人公司常见死法：获客与客户沟通占固定时段，开发有上限。",
    "acceptance": [],
    "practice": "给下周排三个经营时段并写进日历，周末复盘执行情况。",
    "related": [
      "biz-90days",
      "pf-k-analytics",
      "pf-k-growth"
    ]
  },
  {
    "id": "soc-personal-decision",
    "kind": "knowledge",
    "title": "决策复盘：区分运气与判断",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "重要决定写下依据与预期，30 天后对照；只记结果会把运气当能力。",
    "acceptance": [],
    "practice": "回看 30 天前一个决定，按四字段补记并写结论。",
    "related": [
      "pf-k-analytics",
      "pf-k-iterate",
      "soc-personal-stoploss"
    ]
  },
  {
    "id": "soc-personal-stoploss",
    "kind": "knowledge",
    "title": "止损与转向：预先写好退出条件",
    "level": "必备",
    "category": "社会与商业通识",
    "summary": "投入上限、验证期限、指标门槛预先写；到了就执行，不靠当下情绪谈判。",
    "acceptance": [],
    "practice": "为当前项目写三条止损线，贴在工作台项目页备注里。",
    "related": [
      "pf-k-scale-exit",
      "soc-unit-payback"
    ]
  },
  {
    "id": "soc-personal-energy",
    "kind": "knowledge",
    "title": "精力管理与长期主义",
    "level": "常用",
    "category": "社会与商业通识",
    "summary": "你本人是公司最大的资产与单点故障：睡眠、运动、节奏管理是产能投资。",
    "acceptance": [],
    "practice": "本周固定两个运动时段与一个无消息整块时间，执行后在周复盘记录。",
    "related": [
      "soc-personal-time",
      "biz-automation-boundary",
      "pf-k-iterate"
    ]
  }
];

export const REAL_KNOWLEDGE_BY_ID: Record<string, RealKnowledgeItem> = Object.fromEntries(REAL_KNOWLEDGE_ITEMS.map((item) => [item.id, item]));

export const REPO_GUIDE_STAGES: RepoGuideStage[] = [
  {
    "no": 0,
    "title": "计算机与编程地基",
    "goal": "把电脑、环境、目录、架构与运行原理一次讲清，装好并验证通过，能指挥 AI 且看懂它在干什么。",
    "prereq": "会用电脑和浏览器即可，不要求写过代码。",
    "output": "一台能跑项目、能提交回滚、能看懂报错的开发环境 + 一个跑起来的最小项目。"
  },
  {
    "no": 1,
    "title": "网页基础 HTML / CSS / JS / HTTP",
    "goal": "看懂网页的骨架、外观、行为与请求，能指挥 AI 改页面并在浏览器验证。",
    "prereq": "阶段 0：环境与终端可用。",
    "output": "一个响应式静态页面，能解释一次请求发生了什么。"
  },
  {
    "no": 2,
    "title": "前端工程化 React + TypeScript",
    "goal": "用组件、状态、路由组织真实产品界面，类型与构建门禁兜底。",
    "prereq": "阶段 1：网页三件套直觉。",
    "output": "一个多页面前端应用，状态设计完整、真机可用。"
  },
  {
    "no": 3,
    "title": "后端契约、数据一致性与失败设计（Python + FastAPI）",
    "goal": "设计 API 契约、守住数据一致性、预先决定失败时怎么办：鉴权授权、事务幂等、并发、超时重试限流、支付回调、文件上传、后台任务与验收。",
    "prereq": "阶段 0–2：环境、HTTP、前端调用。",
    "output": "一套带契约、权限、幂等与失败设计的后端 API，沙箱支付与越权实测通过。"
  },
  {
    "no": 4,
    "title": "数据库与向量检索",
    "goal": "数据建模、迁移、备份与向量检索，权限隔离不裸奔。",
    "prereq": "阶段 3：后端接口。",
    "output": "带迁移与备份的数据库 + 一次向量检索实测。"
  },
  {
    "no": 5,
    "title": "文档与数据处理",
    "goal": "把文档、表格、网页变成可检索、可引用、可评测的数据管线。",
    "prereq": "阶段 3–4：接口与数据库。",
    "output": "一条文档解析→切块→入库→引用的管线。"
  },
  {
    "no": 6,
    "title": "服务部署 Linux / Docker / Nginx / HTTPS",
    "goal": "把应用稳定发布到公网：服务器选型、Linux/SSH/防火墙、Docker/systemd、Nginx/Caddy 与 HTTPS、域名备案、监控回滚齐全。",
    "prereq": "阶段 3：能跑的后端服务。",
    "output": "一个可公开访问、能回滚、有告警的线上版本。"
  },
  {
    "no": 7,
    "title": "工程化 Git / 测试 / CI/CD / 可观测",
    "goal": "用测试、门禁、审查与日志约束 AI 与自己，改动可控可追溯。",
    "prereq": "阶段 0 的 Git + 任一可运行项目。",
    "output": "提交前自动检查、合并有门禁、线上问题可定位。"
  },
  {
    "no": 8,
    "title": "AI 产品工程 LLM / RAG / Agent / 评测",
    "goal": "把不确定的模型装进确定的产品：要不要 AI、选型成本、结构化输出、工具调用、检索记忆、流式、工作流 Agent、评测、注入安全与限额降级。",
    "prereq": "阶段 3–5：后端、数据库、文档管线；阶段 7 的门禁意识。",
    "output": "一个带评测集、限额降级与成本账的 AI 功能，能说清单次与单用户成本。"
  },
  {
    "no": 9,
    "title": "运营、成本与可靠性",
    "goal": "能看见问题、能恢复数据、能安全发布、能算清账：监控告警、备份恢复、灰度回滚、成本账、容量、故障处理与数据迭代；K8s/VPC 为选修。",
    "prereq": "阶段 6–8：已上线且有 AI 功能。",
    "output": "监控告警、恢复演练、回滚路径、成本账与故障手册齐全的线上产品。"
  }
];

export const REPO_PRODUCT_STEPS: RepoProductStep[] = [
  {
    "id": "idea",
    "no": 1,
    "phaseId": "discover",
    "title": "灵感与需求发现",
    "short": "灵感发现",
    "role": "产品经理（选题）",
    "duration": "1–3 天",
    "goal": "把模糊灵感收敛成一句可验证的假设：谁、在什么场景、被什么问题卡住、现在怎么凑合解决。",
    "outputs": [
      "一页选题卡（用户/场景/痛点/现状/假设）",
      "3 个待验证问题",
      "关停标准草案（什么证据出现就放弃）"
    ],
    "stageNos": [],
    "itemIds": [
      "d10-k1",
      "d1-k6",
      "d1-k9",
      "pf-k-idea",
      "sc-aitool"
    ]
  },
  {
    "id": "interview",
    "no": 2,
    "phaseId": "discover",
    "title": "用户访谈与验证",
    "short": "访谈验证",
    "role": "用户研究员",
    "duration": "3–7 天",
    "goal": "用行为证据（过去怎么做、花过多少钱）替代意见（你会不会用），验证痛点与付费意愿。",
    "outputs": [
      "访谈记录表（原话+行为）",
      "验证结论：继续/调整/放弃",
      "落地页或候补名单数据（可选）"
    ],
    "stageNos": [],
    "itemIds": [
      "pf-k-interview",
      "pf-tpl-interview-record",
      "d10-k1",
      "pf-k-idea"
    ]
  },
  {
    "id": "competitor",
    "no": 3,
    "phaseId": "discover",
    "title": "竞品与定位",
    "short": "竞品定位",
    "role": "产品经理（定位）",
    "duration": "2–4 天",
    "goal": "摸清直接竞品、间接替代与「不做任何事」三种对手，找到一个小而明确的切入点。",
    "outputs": [
      "竞品矩阵（对象/价格/强项/短板/用户抱怨）",
      "定位一句话：为谁、解决什么、与替代方案有何不同",
      "不做清单（明确放弃的战场）"
    ],
    "stageNos": [],
    "itemIds": [
      "q-k-judge-tutorials",
      "d11-k6",
      "d10-k1"
    ]
  },
  {
    "id": "pricing",
    "no": 4,
    "phaseId": "discover",
    "title": "价值主张与定价",
    "short": "价值定价",
    "role": "产品经理 + 财务",
    "duration": "2–3 天",
    "goal": "把价值主张写成用户能复述的话，并用成本倒推定价下限、用访谈与竞品定价上限。",
    "outputs": [
      "价值主张一句话+三条支撑",
      "定价方案（模式/档位/免费边界/退款政策）",
      "盈亏平衡测算（多少付费用户覆盖月成本）"
    ],
    "stageNos": [
      8,
      9
    ],
    "itemIds": [
      "d10-k3",
      "pf-tpl-pricing-sheet",
      "pf-k-pricing",
      "d9-k4",
      "q-k-token-billing"
    ]
  },
  {
    "id": "prd",
    "no": 5,
    "phaseId": "define",
    "title": "PRD / Spec 规格",
    "short": "PRD 规格",
    "role": "产品经理",
    "duration": "2–5 天",
    "goal": "把需求写成可验收的规格：功能、规则、异常、非目标、验收标准，AI 与你共用同一份真相源。",
    "outputs": [
      "PRD/Spec 文档（功能清单+规则+异常+非目标）",
      "每条功能的验收标准",
      "待确认项清单（不许 AI 猜）"
    ],
    "stageNos": [
      2
    ],
    "itemIds": [
      "d4-k3",
      "d4-k2",
      "tpl-1",
      "u26-k-spec-driven",
      "gh-k-spec-three",
      "d10-k2"
    ]
  },
  {
    "id": "ux",
    "no": 6,
    "phaseId": "define",
    "title": "信息架构与 UX/UI",
    "short": "架构与体验",
    "role": "产品设计师",
    "duration": "3–7 天",
    "goal": "定页面清单、导航与每页状态（加载/空/错/成功），先低保真走通核心路径再谈好看。",
    "outputs": [
      "信息架构图（页面/层级/入口）",
      "核心路径线框（低保真）",
      "设计系统最小集（色/字/间距/组件）",
      "每页四状态设计"
    ],
    "stageNos": [
      1,
      2
    ],
    "itemIds": [
      "d5-k3",
      "d5-k4",
      "d5-k5",
      "d5-k8",
      "tool-17",
      "tool-19"
    ]
  },
  {
    "id": "tech",
    "no": 7,
    "phaseId": "define",
    "title": "技术选型与架构",
    "short": "技术选型",
    "role": "技术负责人",
    "duration": "2–4 天",
    "goal": "按用户位置、成本、维护能力选形态与技术栈，画架构图并写清退出/迁移路径。",
    "outputs": [
      "形态决策（Web/小程序/App/插件）",
      "架构图（前端/后端/数据/AI/第三方）",
      "选型表（候选/理由/成本/迁移）"
    ],
    "stageNos": [
      0,
      3,
      4,
      6,
      8
    ],
    "itemIds": [
      "d11-k6",
      "sys-arch-layers",
      "sys-arch-baas-vs-self",
      "u26-k-dual-stack",
      "q-k-exit-migration"
    ]
  },
  {
    "id": "data-api",
    "no": 8,
    "phaseId": "define",
    "title": "数据模型与 API",
    "short": "数据与 API",
    "role": "后端工程师",
    "duration": "3–7 天",
    "goal": "设计实体、字段、权限与接口契约：鉴权授权、幂等、错误码、分页与限流先定后写。",
    "outputs": [
      "数据模型（实体/字段/关系/索引）",
      "API 契约（路径/参数/响应/错误码）",
      "权限矩阵（谁能读/写/删什么）"
    ],
    "stageNos": [
      3,
      4
    ],
    "itemIds": [
      "d6-k1",
      "d6-k2",
      "d6-k3",
      "d6-k5",
      "d6-k6",
      "q-k-thirdparty-api"
    ]
  },
  {
    "id": "mvp",
    "no": 9,
    "phaseId": "build",
    "title": "原型与 MVP",
    "short": "原型 MVP",
    "role": "全栈开发",
    "duration": "1–4 周",
    "goal": "只做核心价值一条链：能注册、能完成核心任务、能收费（或先手动收费），其余全砍。",
    "outputs": [
      "可用的 MVP（核心路径走通）",
      "砍掉清单与后续版本池",
      "首批试用用户名单"
    ],
    "stageNos": [
      2,
      8
    ],
    "itemIds": [
      "d10-k2",
      "sc-aitool",
      "u26-k-zero-code-graduation"
    ]
  },
  {
    "id": "build",
    "no": 10,
    "phaseId": "build",
    "title": "开发任务拆分与 Agent 协作",
    "short": "开发协作",
    "role": "技术负责人 + 审查者",
    "duration": "贯穿开发期",
    "goal": "任务拆到可验证、可回滚的小步；AGENTS.md 定规则，Spec 定需求，审查与门禁兜底。",
    "outputs": [
      "任务看板（小步+验收）",
      "可合并的代码与提交记录",
      "审查记录与门禁结果"
    ],
    "stageNos": [
      2,
      3,
      7,
      8
    ],
    "itemIds": [
      "d4-k5",
      "d4-k6",
      "u26-k-four-piece",
      "gh-k-parallel-review",
      "gh-k-harness-map",
      "tpl-3"
    ]
  },
  {
    "id": "test",
    "no": 11,
    "phaseId": "build",
    "title": "测试与验收",
    "short": "测试验收",
    "role": "测试/验收负责人",
    "duration": "3–7 天（后持续）",
    "goal": "按 Spec 验收标准逐项验证：核心链、权限越权、金额、异常与 AI 评测集，门禁自动化。",
    "outputs": [
      "验收报告（逐项过/不过）",
      "自动化测试与 CI 门禁",
      "已知问题清单与修复优先级"
    ],
    "stageNos": [
      7,
      8
    ],
    "itemIds": [
      "d8-k1",
      "d8-k2",
      "gh-k-golden-tasks",
      "gh-k-browser-verify",
      "d7-k7",
      "u26-k-private-eval"
    ]
  },
  {
    "id": "launch",
    "no": 12,
    "phaseId": "build",
    "title": "部署与上线",
    "short": "部署上线",
    "role": "运维/SRE（一人版）",
    "duration": "2–5 天",
    "goal": "域名、HTTPS、环境变量、备份、监控告警、回滚路径齐全，上线清单逐项过。",
    "outputs": [
      "可公开访问的线上版本",
      "备份与恢复演练记录",
      "监控告警与回滚方案"
    ],
    "stageNos": [
      6,
      9
    ],
    "itemIds": [
      "d9-k1",
      "d9-k2",
      "d9-k3",
      "d9-k6",
      "tpl-6",
      "ops-k-monitoring",
      "ops-k-backup-drill"
    ]
  },
  {
    "id": "payment",
    "no": 13,
    "phaseId": "grow",
    "title": "支付与收款",
    "short": "支付收款",
    "role": "财务 + 后端",
    "duration": "3–7 天",
    "goal": "收款路径与主体匹配，沙箱与小额实付全流程通，回调幂等、退款对账有 SOP。",
    "outputs": [
      "跑通的收款链路（下单/支付/回调/开通权益）",
      "订单与对账表",
      "退款 SOP"
    ],
    "stageNos": [
      3,
      9
    ],
    "itemIds": [
      "d10-k4",
      "d6-k5",
      "tool-26",
      "tool-27",
      "tool-28",
      "q-k-refund-reconciliation",
      "q-k-account-quota"
    ]
  },
  {
    "id": "growth",
    "no": 14,
    "phaseId": "grow",
    "title": "SEO、获客与内容",
    "short": "获客增长",
    "role": "增长/内容运营",
    "duration": "持续，每周固定投入",
    "goal": "选一两个主渠道打透：搜索、社区、内容、发布、合作，落地页承接并可测量转化。",
    "outputs": [
      "主渠道与内容日历",
      "落地页（价值/证据/价格/行动）",
      "渠道转化记录表"
    ],
    "stageNos": [
      1
    ],
    "itemIds": [
      "pf-k-growth",
      "d10-k6",
      "tool-30",
      "tool-32",
      "sc-content"
    ]
  },
  {
    "id": "analytics",
    "no": 15,
    "phaseId": "grow",
    "title": "数据分析与漏斗",
    "short": "数据分析",
    "role": "数据分析（一人版）",
    "duration": "埋点 1–2 天，后每周看",
    "goal": "定义激活事件与北极星指标，看激活/转化/留存/收入/成本五个数，驱动迭代决策。",
    "outputs": [
      "事件埋点清单",
      "周数据表（漏斗+收入+成本）",
      "基于数据的迭代决策记录"
    ],
    "stageNos": [
      9
    ],
    "itemIds": [
      "pf-k-analytics",
      "tool-31",
      "d9-k4"
    ]
  },
  {
    "id": "iterate",
    "no": 16,
    "phaseId": "operate",
    "title": "迭代路线与版本管理",
    "short": "迭代路线",
    "role": "产品经理",
    "duration": "每 1–2 周一版",
    "goal": "反馈分类排优先级，版本路线公开透明，每版有主题、验收与回滚，不被需求牵着跑。",
    "outputs": [
      "版本路线图（本版/下版/远期）",
      "反馈分类与优先级表",
      "发版记录与变更日志"
    ],
    "stageNos": [
      7,
      9
    ],
    "itemIds": [
      "pf-k-support",
      "d9-k6",
      "pf-k-iterate"
    ]
  },
  {
    "id": "support",
    "no": 17,
    "phaseId": "operate",
    "title": "客服、退款与口碑",
    "short": "客服退款",
    "role": "客服/运营",
    "duration": "持续，响应时限自定",
    "goal": "客服入口清晰、高频问题自助化、退款爽快有 SOP，投诉变成改进与口碑机会。",
    "outputs": [
      "帮助中心/FAQ",
      "退款 SOP 与记录",
      "投诉处理与复盘记录"
    ],
    "stageNos": [
      9
    ],
    "itemIds": [
      "pf-k-support",
      "q-k-support-helpcenter",
      "q-k-community"
    ]
  },
  {
    "id": "finance-legal",
    "no": 18,
    "phaseId": "operate",
    "title": "财务、法务与合规",
    "short": "财务法务",
    "role": "财务/法务（一人版，必要时请专业人士）",
    "duration": "上线前打底，后每月对账",
    "goal": "主体与收款匹配、收入合规申报、隐私协议与内容标识齐全、成本账每月算清。",
    "outputs": [
      "月度财务表（收入/成本/毛利/现金流）",
      "合规清单（备案/隐私/协议/标识/版权）",
      "发票与申报安排"
    ],
    "stageNos": [
      6,
      9
    ],
    "itemIds": [
      "pf-k-finance-legal",
      "u26-k-cn-compliance",
      "q-k-privacy-terms",
      "q-k-license-copyright",
      "ops-k-cost-ledger"
    ]
  },
  {
    "id": "scale-exit",
    "no": 19,
    "phaseId": "operate",
    "title": "规模化、接单与关停决策",
    "short": "规模化/关停",
    "role": "创始人（一人公司负责人）",
    "duration": "每季度复盘决策",
    "goal": "用留存、毛利、渠道成本与个人精力四账做决策：规模化、维持、接单补现金流或关停善后。",
    "outputs": [
      "季度决策记录（放大/维持/转型/关停）",
      "规模化清单或关停善后清单",
      "接单/合作现金流安排（如需）"
    ],
    "stageNos": [
      9
    ],
    "itemIds": [
      "pf-k-scale-exit",
      "sc-freelance",
      "soc-law-contract",
      "pf-k-iterate",
      "d1-k9"
    ]
  }
];

export const REPO_BIZ_SYSTEMS: RepoBizSystem[] = [
  {
    "id": "research",
    "no": 1,
    "name": "市场研究",
    "question": "海外到底谁在为什么问题付钱？",
    "goal": "用真实信号（搜索、抱怨、竞品差评、付费行为）代替想象，选出一个窄市场与切入点。",
    "stageNos": [
      1
    ],
    "productSteps": [
      1,
      2,
      3
    ],
    "itemIds": [
      "pf-k-idea",
      "pf-k-competitor",
      "pf-tpl-competitor-matrix"
    ]
  },
  {
    "id": "product",
    "no": 2,
    "name": "产品研发",
    "question": "怎么小步做出能收费的版本？",
    "goal": "把验证过的需求做成可收费的最小产品，研发节奏服务于经营闭环而非功能完整度。",
    "stageNos": [
      2,
      3,
      4,
      7
    ],
    "productSteps": [
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "itemIds": [
      "pf-k-mvp",
      "pf-k-prd",
      "sc-aitool"
    ]
  },
  {
    "id": "ai",
    "no": 3,
    "name": "AI 生产力",
    "question": "一个人怎么干出一个团队的产出？",
    "goal": "把 AI 用在研究、写作、设计、编程、客服草稿上，但资金、法律承诺与删除类操作永远人工审批。",
    "stageNos": [
      8
    ],
    "productSteps": [
      10,
      16
    ],
    "itemIds": [
      "pf-k-build",
      "pf-k-support"
    ]
  },
  {
    "id": "brand",
    "no": 4,
    "name": "品牌与网站",
    "question": "客户在哪里找到你、凭什么信你？",
    "goal": "独立站是自己的货架与信任凭证：域名、邮箱、产品页、定价页、帮助中心、隐私与条款齐全。",
    "stageNos": [
      2,
      6
    ],
    "productSteps": [
      6,
      12,
      14
    ],
    "itemIds": [
      "sc-site",
      "pf-k-ux",
      "pf-k-launch"
    ]
  },
  {
    "id": "acquisition",
    "no": 5,
    "name": "海外获客",
    "question": "客户从哪里来，成本可控吗？",
    "goal": "选一个主渠道打透（SEO/内容/社区/发布/邮件），用实验表记录成本与转化，不撒胡椒面。",
    "stageNos": [
      2,
      9
    ],
    "productSteps": [
      14,
      15
    ],
    "itemIds": [
      "pf-k-growth",
      "pf-tr-no-traffic"
    ]
  },
  {
    "id": "sales",
    "no": 6,
    "name": "销售转化",
    "question": "感兴趣的人怎么变成付费客户？",
    "goal": "从线索到成交有记录、有跟进节奏：CRM 最小字段、报价模板、异议处理、成交后交付衔接。",
    "stageNos": [
      9
    ],
    "productSteps": [
      4,
      14
    ],
    "itemIds": [
      "pf-k-pricing",
      "soc-unit-ltv-cac",
      "sc-freelance"
    ]
  },
  {
    "id": "payment",
    "no": 7,
    "name": "支付与交付",
    "question": "钱怎么收进来、权益怎么自动开通？",
    "goal": "按主体与产品类型选对收款路径（网关/MoR/多币种账户/平台代收），支付通知驱动权益开通与回收。",
    "stageNos": [
      3,
      9
    ],
    "productSteps": [
      13,
      17
    ],
    "itemIds": [
      "pf-k-payment",
      "sc-paid",
      "pf-tr-refund-dispute"
    ]
  },
  {
    "id": "support",
    "no": 8,
    "name": "客户服务",
    "question": "一个人怎么扛住客户问题？",
    "goal": "三级服务体系：FAQ/知识库自助 → AI 草稿辅助 → 人工处理；响应时限与退款政策公开透明。",
    "stageNos": [
      9
    ],
    "productSteps": [
      17
    ],
    "itemIds": [
      "pf-k-support",
      "sc-kb"
    ]
  },
  {
    "id": "automation",
    "no": 9,
    "name": "自动化运营",
    "question": "哪些重复劳动可以交给机器？",
    "goal": "先用脚本/API/Webhook/定时任务/MCP 跑通自动化；跨系统编排工具只作选修，权限与维护成本算清。",
    "stageNos": [
      7,
      8,
      9
    ],
    "productSteps": [
      15,
      16
    ],
    "itemIds": [
      "sc-auto",
      "pf-k-analytics"
    ]
  },
  {
    "id": "finance",
    "no": 10,
    "name": "财务与合规",
    "question": "账算得清吗？风险兜得住吗？",
    "goal": "记账、合同、税务与数据合规有清单有节奏；MoR 不消除创始人自身的所得税、记账与经营义务。",
    "stageNos": [
      9
    ],
    "productSteps": [
      18,
      19
    ],
    "itemIds": [
      "pf-k-finance-legal",
      "soc-unit-margin",
      "pf-tpl-pricing-sheet"
    ]
  }
];

export const REPO_CANONICAL_TOPICS: RepoCanonicalTopic[] = [
  {
    "key": "git",
    "mainId": "d2-k8",
    "related": [
      "mig-k-gitleaks",
      "deep-c-worktree"
    ]
  },
  {
    "key": "mcp",
    "mainId": "d7-k6",
    "related": [
      "u26-k-mcp2026",
      "tool-33"
    ]
  },
  {
    "key": "seo",
    "mainId": "d10-k6",
    "related": []
  },
  {
    "key": "context",
    "mainId": "d4-k4",
    "related": [
      "u26-k-context-ops",
      "u26-c-context-rot"
    ]
  },
  {
    "key": "rag",
    "mainId": "d7-k4",
    "related": [
      "u26-k-agentic-rag",
      "mig-k-chunking",
      "mig-k-tenant-isolation",
      "mig-tpl-rag-isolation",
      "mig-sc-rag-isolation"
    ]
  },
  {
    "key": "agents-md",
    "mainId": "u26-k-agents-md",
    "related": [
      "tpl-3"
    ]
  },
  {
    "key": "skills",
    "mainId": "u26-k-agent-skills",
    "related": [
      "d4-k7",
      "u26-tpl-skill-md"
    ]
  },
  {
    "key": "spec",
    "mainId": "u26-k-spec-driven",
    "related": [
      "d4-k3",
      "tpl-1"
    ]
  }
];
