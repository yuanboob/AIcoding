interface DomainVisualSchemaSvgProps {
  domainId: number;
  isDark: boolean;
  onSelectExample?: (exampleId: string) => void;
}

interface Palette {
  bg: string;
  card: string;
  cardAlt: string;
  border: string;
  text: string;
  muted: string;
  blue: string;
  blueSoft: string;
  blueText: string;
  emerald: string;
  emeraldSoft: string;
  emeraldText: string;
  amber: string;
  amberSoft: string;
  amberText: string;
  rose: string;
  roseSoft: string;
  roseText: string;
  indigo: string;
  indigoSoft: string;
  indigoText: string;
}

function usePalette(isDark: boolean): Palette {
  if (isDark) {
    return {
      bg: '#081736',
      card: '#102450',
      cardAlt: '#0c1c40',
      border: '#3b5b96',
      text: '#f8fafc',
      muted: '#93c5fd',
      blue: '#60a5fa',
      blueSoft: '#16356d',
      blueText: '#dbeafe',
      emerald: '#34d399',
      emeraldSoft: '#0d3a32',
      emeraldText: '#d1fae5',
      amber: '#fbbf24',
      amberSoft: '#3f2810',
      amberText: '#fef3c7',
      rose: '#fb7185',
      roseSoft: '#431828',
      roseText: '#ffe4e6',
      indigo: '#818cf8',
      indigoSoft: '#22245e',
      indigoText: '#e0e7ff',
    };
  }
  return {
    bg: '#f8fafc',
    card: '#ffffff',
    cardAlt: '#f1f5f9',
    border: '#cbd5e1',
    text: '#0f172a',
    muted: '#475569',
    blue: '#2563eb',
    blueSoft: '#eff6ff',
    blueText: '#1e3a8a',
    emerald: '#059669',
    emeraldSoft: '#ecfdf5',
    emeraldText: '#065f46',
    amber: '#d97706',
    amberSoft: '#fffbeb',
    amberText: '#78350f',
    rose: '#e11d48',
    roseSoft: '#fff1f2',
    roseText: '#881337',
    indigo: '#4f46e5',
    indigoSoft: '#eef2ff',
    indigoText: '#312e81',
  };
}

const DIAGRAM_META: Record<number, { title: string; subtitle: string; note: string }> = {
  1: {
    title: '图解：本地与公网的 5 层运行全景（报错该往哪一层找）',
    subtitle: '把日常高频概念放回各自真正所在的位置，一眼看懂谁负责什么、出问题先查谁',
    note: '口诀：页面打不开先看 1→2 层；接口 404/500 看 3 层；密钥没生效看 4 层；代码改乱看 5 层。',
  },
  2: {
    title: '图解：需求取舍 2×2 象限（为什么首版必须砍掉一大半功能）',
    subtitle: '按“核心转化价值 × 开发工作量”落点，避免把 3 周时间花在没人付费的边角功能上',
    note: '经验：先打通左上角 3–4 个 P0 闭环收到第一个付费用户，再把低频功能留到以后或先人工兜底。',
  },
  3: {
    title: '图解：多租户隔离与支付回调幂等双防线',
    subtitle: '上面挡住“跨公司串数据”，下面挡住“重复通知充两次钱”',
    note: '要点：tenant_id 只能来自服务端登录会话；支付回调必须“先验签 + 再用唯一 event_id 事务去重”。',
  },
  4: {
    title: '图解：真实页面必须补齐的五态界面线框',
    subtitle: 'Demo 只画最右边的“成功态”，但真实用户 80% 的差评都来自前 4 个状态缺失',
    note: '自查：任何一个拉取数据的页面，在断网、没权限、首次空库、接口慢四种情况下都有明确出口。',
  },
  5: {
    title: '图解：AI 协作开发的 4 层可靠度跃迁',
    subtitle: '为什么只靠“随手聊天”越做越乱？每往上加一层约束，返工率都会明显下降',
    note: '建议：原型探索可用 L1；真实要上线收钱的功能，至少要做到 L2 规格 + L4 独立验证门禁。',
  },
  6: {
    title: '图解：可信 RAG 问答的检索分流与防幻觉漏斗',
    subtitle: '用相关性阈值把“没依据的问题”提前拦下，既消灭胡编出处，又省掉无效 Token 成本',
    note: '关键：模型生成后，服务端必须再次核对引用 ID 是否真的存在于本次检索结果里。',
  },
  7: {
    title: '图解：上线前 4 道纵深质量与安全防线',
    subtitle: '越靠左发现问题成本越低，越靠右发现问题对用户伤害越大',
    note: '原则：“生成代码”与“验证代码”分离，不要因为 AI 说“已修复”就跳过测试和真机冒烟。',
  },
  8: {
    title: '图解：早期 SaaS 单机生产部署与恢复拓扑',
    subtitle: '一台云服务器足以稳稳承接早期数千用户，重点是网络收口、数据卷隔离与对账闭环',
    note: '红线：数据库绝不暴露公网端口；容器必挂持久化卷；定时快照要演练过一次真恢复才算数。',
  },
};

function StackDiagram({ p }: { p: Palette }) {
  const layers = [
    { y: 18, tag: 'L1 客户端', title: '浏览器 / 手机界面', desc: '展示页面、发 HTTP 请求（控制台 Network 看状态码）', bg: p.blueSoft, stroke: p.blue, fg: p.blueText },
    { y: 74, tag: 'L2 网络入口', title: '域名 · DNS · HTTPS (443)', desc: '把网址解析为服务器 IP，并给请求加密防窃听', bg: p.indigoSoft, stroke: p.indigo, fg: p.indigoText },
    { y: 130, tag: 'L3 服务进程', title: '终端启动的程序与端口 (:3000)', desc: '处理路由、登录态与业务逻辑（报 404/500 查这里）', bg: p.emeraldSoft, stroke: p.emerald, fg: p.emeraldText },
    { y: 186, tag: 'L4 配置与密钥', title: '.env 环境变量 / .env.example', desc: '数据库地址、API Key（只读本机，绝不提交进 Git）', bg: p.amberSoft, stroke: p.amber, fg: p.amberText },
    { y: 242, tag: 'L5 文件与版本', title: '文件路径树 + Git 提交历史', desc: '代码文件组织与小步分支（改崩了靠 revert 秒回滚）', bg: p.cardAlt, stroke: p.border, fg: p.text },
  ];
  return (
    <svg viewBox="0 0 880 306" className="w-full h-auto" role="img" aria-label="本地与公网五层运行全景图">
      <rect x="0" y="0" width="880" height="306" rx="12" fill={p.bg} />
      {layers.map((l, i) => (
        <g key={l.tag}>
          <rect x="28" y={l.y} width="824" height="46" rx="10" fill={l.bg} stroke={l.stroke} strokeWidth="1.5" />
          <text x="48" y={l.y + 28} fontSize="12" fontWeight="700" fill={l.stroke === p.border ? p.muted : l.stroke} fontFamily="ui-monospace, monospace">{l.tag}</text>
          <text x="160" y={l.y + 28} fontSize="14" fontWeight="700" fill={l.fg}>{l.title}</text>
          <text x="440" y={l.y + 28} fontSize="12.5" fill={p.muted}>{l.desc}</text>
          {i < layers.length - 1 && (
            <line x1="100" y1={l.y + 46} x2="100" y2={l.y + 56} stroke={p.border} strokeWidth="2" />
          )}
        </g>
      ))}
    </svg>
  );
}

function QuadrantDiagram({ p }: { p: Palette }) {
  return (
    <svg viewBox="0 0 880 310" className="w-full h-auto" role="img" aria-label="需求取舍2x2象限图">
      <rect x="0" y="0" width="880" height="310" rx="12" fill={p.bg} />
      {/* 4 quadrants */}
      <rect x="76" y="28" width="382" height="118" rx="10" fill={p.emeraldSoft} stroke={p.emerald} strokeWidth="1.5" />
      <rect x="470" y="28" width="382" height="118" rx="10" fill={p.blueSoft} stroke={p.blue} strokeWidth="1.5" />
      <rect x="76" y="158" width="382" height="118" rx="10" fill={p.amberSoft} stroke={p.amber} strokeWidth="1.5" />
      <rect x="470" y="158" width="382" height="118" rx="10" fill={p.roseSoft} stroke={p.rose} strokeWidth="1.5" />

      {/* Labels */}
      <text x="96" y="54" fontSize="13.5" fontWeight="700" fill={p.emeraldText}>P0 本期必做（高价值 · 低/中成本）</text>
      <text x="96" y="78" fontSize="12" fill={p.text}>• 注册登录与核心闭环主路径</text>
      <text x="96" y="100" fontSize="12" fill={p.text}>• 支付开通与额度控制（防止亏本）</text>
      <text x="96" y="122" fontSize="12" fill={p.text}>• 1 页 PRD 明确的核心结果导出</text>

      <text x="490" y="54" fontSize="13.5" fontWeight="700" fill={p.blueText}>P1 分期迭代（高价值 · 高成本）</text>
      <text x="490" y="78" fontSize="12" fill={p.text}>• CSV 批量导入与历史数据迁移</text>
      <text x="490" y="100" fontSize="12" fill={p.text}>• 团队协作多席位与审批流</text>
      <text x="490" y="122" fontSize="12" fill={p.text}>• 等前 10 个付费客户验证后再拆期做</text>

      <text x="96" y="184" fontSize="13.5" fontWeight="700" fill={p.amberText}>先人工兜底（低频 · 暂缓自动化）</text>
      <text x="96" y="208" fontSize="12" fill={p.text}>• 发票开具与邮件寄送（首版手工发）</text>
      <text x="96" y="230" fontSize="12" fill={p.text}>• 个性化客服配置与定制报告</text>
      <text x="96" y="252" fontSize="12" fill={p.text}>• 触发条件：人工每周超过 3 小时再开发</text>

      <text x="490" y="184" fontSize="13.5" fontWeight="700" fill={p.roseText}>坚决不做（非目标 · 吞噬时间）</text>
      <text x="490" y="208" fontSize="12" fill={p.text}>• 可拖拽低代码自定义工作流画布</text>
      <text x="490" y="230" fontSize="12" fill={p.text}>• 还没用户就先做双端原生 App 上架</text>
      <text x="490" y="252" fontSize="12" fill={p.text}>• 复杂 6 级组织权限树</text>

      {/* Axis labels */}
      <text x="36" y="152" fontSize="12" fontWeight="700" fill={p.muted} textAnchor="middle" transform="rotate(-90 36 152)">核心转化价值（低 → 高）</text>
      <text x="464" y="296" fontSize="12" fontWeight="700" fill={p.muted} textAnchor="middle">实现成本与复杂度（低 → 高）</text>
    </svg>
  );
}

function DualLaneBackendDiagram({ p }: { p: Palette }) {
  return (
    <svg viewBox="0 0 880 288" className="w-full h-auto" role="img" aria-label="多租户隔离与支付回调幂等双防线图">
      <rect x="0" y="0" width="880" height="288" rx="12" fill={p.bg} />
      {/* Lane 1: Tenant isolation */}
      <rect x="24" y="20" width="832" height="114" rx="10" fill={p.card} stroke={p.border} strokeWidth="1.2" />
      <text x="42" y="42" fontSize="12" fontWeight="700" fill={p.blue}>防线一 · 多租户数据隔离（绝不信任前端传入的 ID）</text>
      <rect x="42" y="56" width="150" height="58" rx="8" fill={p.blueSoft} stroke={p.blue} />
      <text x="117" y="80" fontSize="12.5" fontWeight="700" fill={p.blueText} textAnchor="middle">租户 A 会话请求</text>
      <text x="117" y="99" fontSize="11" fill={p.muted} textAnchor="middle">尝试改 URL 读 B 订单</text>

      <line x1="192" y1="85" x2="236" y2="85" stroke={p.blue} strokeWidth="2" />
      <rect x="236" y="56" width="210" height="58" rx="8" fill={p.amberSoft} stroke={p.amber} />
      <text x="341" y="80" fontSize="12.5" fontWeight="700" fill={p.amberText} textAnchor="middle">服务端注入 tenant_id</text>
      <text x="341" y="99" fontSize="11" fill={p.muted} textAnchor="middle">WHERE tenant_id = session.tid</text>

      <line x1="446" y1="74" x2="496" y2="74" stroke={p.emerald} strokeWidth="2" />
      <rect x="496" y="54" width="160" height="32" rx="6" fill={p.emeraldSoft} stroke={p.emerald} />
      <text x="576" y="74" fontSize="11.5" fontWeight="700" fill={p.emeraldText} textAnchor="middle">匹配 A 数据 → 200 OK</text>

      <line x1="446" y1="98" x2="496" y2="98" stroke={p.rose} strokeWidth="2" strokeDasharray="4 3" />
      <rect x="496" y="90" width="160" height="28" rx="6" fill={p.roseSoft} stroke={p.rose} />
      <text x="576" y="108" fontSize="11.5" fontWeight="700" fill={p.roseText} textAnchor="middle">他人 B 数据 → 403/404</text>

      <rect x="680" y="56" width="154" height="58" rx="8" fill={p.cardAlt} stroke={p.border} />
      <text x="757" y="80" fontSize="12" fontWeight="700" fill={p.text} textAnchor="middle">联合唯一索引</text>
      <text x="757" y="99" fontSize="10.5" fill={p.muted} textAnchor="middle">(tenant_id, invoice_no)</text>

      {/* Lane 2: Webhook Idempotency */}
      <rect x="24" y="152" width="832" height="114" rx="10" fill={p.card} stroke={p.border} strokeWidth="1.2" />
      <text x="42" y="174" fontSize="12" fontWeight="700" fill={p.emerald}>防线二 · 支付回调验签与幂等（同一笔付款推 3 次，只入账 1 次）</text>
      <rect x="42" y="190" width="150" height="58" rx="8" fill={p.indigoSoft} stroke={p.indigo} />
      <text x="117" y="214" fontSize="12.5" fontWeight="700" fill={p.indigoText} textAnchor="middle">回调 evt_109 × 3</text>
      <text x="117" y="233" fontSize="11" fill={p.muted} textAnchor="middle">网络抖动重复投递</text>

      <line x1="192" y1="219" x2="236" y2="219" stroke={p.indigo} strokeWidth="2" />
      <rect x="236" y="190" width="160" height="58" rx="8" fill={p.amberSoft} stroke={p.amber} />
      <text x="316" y="214" fontSize="12.5" fontWeight="700" fill={p.amberText} textAnchor="middle">1. HMAC 验签</text>
      <text x="316" y="233" fontSize="11" fill={p.muted} textAnchor="middle">防伪造“我已付款”</text>

      <line x1="396" y1="219" x2="436" y2="219" stroke={p.emerald} strokeWidth="2" />
      <rect x="436" y="190" width="190" height="58" rx="8" fill={p.blueSoft} stroke={p.blue} />
      <text x="531" y="214" fontSize="12" fontWeight="700" fill={p.blueText} textAnchor="middle">2. INSERT event_id</text>
      <text x="531" y="233" fontSize="10.5" fill={p.muted} textAnchor="middle">ON CONFLICT DO NOTHING</text>

      <line x1="626" y1="208" x2="670" y2="208" stroke={p.emerald} strokeWidth="2" />
      <rect x="670" y="188" width="164" height="28" rx="6" fill={p.emeraldSoft} stroke={p.emerald} />
      <text x="752" y="206" fontSize="11" fontWeight="700" fill={p.emeraldText} textAnchor="middle">第 1 次 → 事务加额度</text>

      <line x1="626" y1="232" x2="670" y2="232" stroke={p.muted} strokeWidth="2" strokeDasharray="4 3" />
      <rect x="670" y="222" width="164" height="28" rx="6" fill={p.cardAlt} stroke={p.border} />
      <text x="752" y="240" fontSize="11" fontWeight="700" fill={p.muted} textAnchor="middle">第 2/3 次 → 跳过返回 200</text>
    </svg>
  );
}

function FiveStatesWireframeDiagram({ p }: { p: Palette }) {
  const states = [
    { x: 24, label: '1. 加载中 Loading', color: p.blue, bg: p.blueSoft, text: p.blueText, desc: '骨架屏，避免闪烁白屏' },
    { x: 194, label: '2. 空数据 Empty', color: p.indigo, bg: p.indigoSoft, text: p.indigoText, desc: '一句引导 + 新建主按钮' },
    { x: 364, label: '3. 错误 Error', color: p.rose, bg: p.roseSoft, text: p.roseText, desc: '说明原因 + 重试出口' },
    { x: 534, label: '4. 无权限 Forbidden', color: p.amber, bg: p.amberSoft, text: p.amberText, desc: '提示找管理员开通' },
    { x: 704, label: '5. 成功 Success', color: p.emerald, bg: p.emeraldSoft, text: p.emeraldText, desc: '清晰数据 + 金额整数分' },
  ];
  return (
    <svg viewBox="0 0 880 230" className="w-full h-auto" role="img" aria-label="前端五态界面线框图">
      <rect x="0" y="0" width="880" height="230" rx="12" fill={p.bg} />
      {states.map((s, idx) => (
        <g key={s.label}>
          <rect x={s.x} y="20" width="152" height="162" rx="10" fill={p.card} stroke={s.color} strokeWidth="1.5" />
          <rect x={s.x} y="20" width="152" height="32" rx="10" fill={s.bg} />
          <text x={s.x + 76} y="41" fontSize="11.5" fontWeight="700" fill={s.text} textAnchor="middle">{s.label}</text>
          {/* Mini wireframe inside each card */}
          {idx === 0 && (
            <>
              <rect x={s.x + 18} y="74" width="116" height="14" rx="4" fill={p.cardAlt} />
              <rect x={s.x + 18} y="98" width="90" height="14" rx="4" fill={p.cardAlt} />
              <rect x={s.x + 18} y="122" width="108" height="14" rx="4" fill={p.cardAlt} />
              <text x={s.x + 76} y="162" fontSize="10.5" fill={p.muted} textAnchor="middle">正在读取数据...</text>
            </>
          )}
          {idx === 1 && (
            <>
              <circle cx={s.x + 76} cy="90" r="18" fill={p.cardAlt} stroke={p.border} strokeDasharray="3 3" />
              <text x={s.x + 76} y="126" fontSize="10.5" fill={p.muted} textAnchor="middle">暂无记录</text>
              <rect x={s.x + 36} y="138" width="80" height="26" rx="6" fill={p.indigo} />
              <text x={s.x + 76} y="155" fontSize="10.5" fontWeight="700" fill="#ffffff" textAnchor="middle">＋ 创建首条</text>
            </>
          )}
          {idx === 2 && (
            <>
              <circle cx={s.x + 76} cy="90" r="18" fill={p.roseSoft} stroke={p.rose} />
              <text x={s.x + 76} y="95" fontSize="16" fontWeight="700" fill={p.rose} textAnchor="middle">!</text>
              <text x={s.x + 76} y="126" fontSize="10.5" fill={p.roseText} textAnchor="middle">网络超时，请重试</text>
              <rect x={s.x + 42} y="138" width="68" height="26" rx="6" fill={p.rose} />
              <text x={s.x + 76} y="155" fontSize="10.5" fontWeight="700" fill="#ffffff" textAnchor="middle">重新加载</text>
            </>
          )}
          {idx === 3 && (
            <>
              <rect x={s.x + 60} y="78" width="32" height="26" rx="5" fill={p.amberSoft} stroke={p.amber} />
              <text x={s.x + 76} y="95" fontSize="12" fontWeight="700" fill={p.amber} textAnchor="middle">锁</text>
              <text x={s.x + 76} y="126" fontSize="10.5" fill={p.amberText} textAnchor="middle">当前角色无权查看</text>
              <text x={s.x + 76} y="152" fontSize="10" fill={p.muted} textAnchor="middle">请联系团队管理员</text>
            </>
          )}
          {idx === 4 && (
            <>
              <rect x={s.x + 16} y="70" width="120" height="24" rx="5" fill={p.emeraldSoft} />
              <text x={s.x + 24} y="86" fontSize="10" fill={p.emeraldText}>账单 #01 · ¥99.00</text>
              <rect x={s.x + 16} y="102" width="120" height="24" rx="5" fill={p.emeraldSoft} />
              <text x={s.x + 24} y="118" fontSize="10" fill={p.emeraldText}>账单 #02 · ¥399.00</text>
              <rect x={s.x + 16} y="134" width="120" height="24" rx="5" fill={p.cardAlt} />
              <text x={s.x + 24} y="150" fontSize="10" fill={p.muted}>合计 ¥498.00</text>
            </>
          )}
          <text x={s.x + 76} y="205" fontSize="11" fill={p.muted} textAnchor="middle">{s.desc}</text>
        </g>
      ))}
    </svg>
  );
}

function AiParadigmStairsDiagram({ p }: { p: Palette }) {
  const steps = [
    { x: 28, y: 152, w: 192, h: 104, tag: 'L1 Vibe Coding', title: '随手聊天写原型', sub: '适合：一次性小工具、演示', risk: '风险：越改越崩，容易幻觉', bg: p.cardAlt, border: p.border, fg: p.text },
    { x: 238, y: 116, w: 196, h: 140, tag: 'L2 Spec 规格驱动', title: '先写契约再动手', sub: '明确目标、边界、非目标与验收', risk: '效果：准确率大幅提升', bg: p.blueSoft, border: p.blue, fg: p.blueText },
    { x: 454, y: 76, w: 196, h: 180, tag: 'L3 Agentic 智能体', title: '读仓库 + 调工具执行', sub: '配合 AGENTS.md 与小步切片', risk: '效果：可完成跨文件闭环', bg: p.indigoSoft, border: p.indigo, fg: p.indigoText },
    { x: 670, y: 36, w: 182, h: 220, tag: 'L4 Harness 工程护栏', title: '独立测试与验收门禁', sub: '类型检查 + 单测 + diff 审查\n+ 真机双向实测', risk: '生产级交付必备底线', bg: p.emeraldSoft, border: p.emerald, fg: p.emeraldText },
  ];
  return (
    <svg viewBox="0 0 880 284" className="w-full h-auto" role="img" aria-label="AI 协作开发四层可靠度阶梯图">
      <rect x="0" y="0" width="880" height="284" rx="12" fill={p.bg} />
      {steps.map((s) => (
        <g key={s.tag}>
          <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="10" fill={s.bg} stroke={s.border} strokeWidth="1.5" />
          <text x={s.x + 14} y={s.y + 23} fontSize="11.5" fontWeight="700" fill={s.border === p.border ? p.muted : s.border} fontFamily="ui-monospace, monospace">{s.tag}</text>
          <text x={s.x + 14} y={s.y + 45} fontSize="13.5" fontWeight="700" fill={s.fg}>{s.title}</text>
          <text x={s.x + 14} y={s.y + 66} fontSize="10.5" fill={p.muted}>{s.sub.split('\n')[0]}</text>
          {s.sub.includes('\n') && (
            <text x={s.x + 14} y={s.y + 82} fontSize="10.5" fill={p.muted}>{s.sub.split('\n')[1]}</text>
          )}
          <text x={s.x + 14} y={242} fontSize="10.5" fontWeight="700" fill={s.border === p.border ? p.muted : s.border}>{s.risk}</text>
        </g>
      ))}
    </svg>
  );
}

function RagFunnelDiagram({ p }: { p: Palette }) {
  return (
    <svg viewBox="0 0 880 250" className="w-full h-auto" role="img" aria-label="RAG 检索分流与防幻觉漏斗图">
      <rect x="0" y="0" width="880" height="250" rx="12" fill={p.bg} />
      <rect x="28" y="80" width="142" height="80" rx="10" fill={p.blueSoft} stroke={p.blue} strokeWidth="1.5" />
      <text x="99" y="114" fontSize="13" fontWeight="700" fill={p.blueText} textAnchor="middle">用户提问</text>
      <text x="99" y="136" fontSize="11" fill={p.muted} textAnchor="middle">+ 租户身份隔离</text>

      <line x1="170" y1="120" x2="210" y2="120" stroke={p.blue} strokeWidth="2" />
      <rect x="210" y="68" width="166" height="104" rx="10" fill={p.indigoSoft} stroke={p.indigo} strokeWidth="1.5" />
      <text x="293" y="102" fontSize="13" fontWeight="700" fill={p.indigoText} textAnchor="middle">混合检索</text>
      <text x="293" y="124" fontSize="11" fill={p.muted} textAnchor="middle">关键词 BM25 + 向量语义</text>
      <text x="293" y="144" fontSize="11" fill={p.muted} textAnchor="middle">取 Top-K 切片打分</text>

      <line x1="376" y1="120" x2="416" y2="120" stroke={p.indigo} strokeWidth="2" />
      <polygon points="486,62 556,120 486,178 416,120" fill={p.amberSoft} stroke={p.amber} strokeWidth="1.5" />
      <text x="486" y="116" fontSize="12" fontWeight="700" fill={p.amberText} textAnchor="middle">最高分</text>
      <text x="486" y="134" fontSize="11.5" fontWeight="700" fill={p.amberText} textAnchor="middle">≥ 阈值？</text>

      {/* Top branch: Yes -> Grounded generation */}
      <path d="M 530 92 L 598 92 L 598 66 L 622 66" fill="none" stroke={p.emerald} strokeWidth="2" />
      <text x="580" y="84" fontSize="10.5" fontWeight="700" fill={p.emerald}>达标</text>
      <rect x="622" y="24" width="230" height="86" rx="10" fill={p.emeraldSoft} stroke={p.emerald} strokeWidth="1.5" />
      <text x="737" y="52" fontSize="12.5" fontWeight="700" fill={p.emeraldText} textAnchor="middle">结构化 JSON 带出处作答</text>
      <text x="737" y="72" fontSize="11" fill={p.muted} textAnchor="middle">后端二次校验 citationIds 存在</text>
      <text x="737" y="92" fontSize="10.5" fill={p.emerald} textAnchor="middle">→ 伪造出处自动降级拒答</text>

      {/* Bottom branch: No -> Honest refusal */}
      <path d="M 530 148 L 598 148 L 598 182 L 622 182" fill="none" stroke={p.rose} strokeWidth="2" />
      <text x="572" y="168" fontSize="10.5" fontWeight="700" fill={p.rose}>低分</text>
      <rect x="622" y="138" width="230" height="86" rx="10" fill={p.roseSoft} stroke={p.rose} strokeWidth="1.5" />
      <text x="737" y="166" fontSize="12.5" fontWeight="700" fill={p.roseText} textAnchor="middle">直接短路 · 诚实拒答</text>
      <text x="737" y="186" fontSize="11" fill={p.muted} textAnchor="middle">跳过昂贵大模型生成（0 幻觉）</text>
      <text x="737" y="206" fontSize="10.5" fill={p.rose} textAnchor="middle">→ 省 100% 无效 Token 费用</text>
    </svg>
  );
}

function DefenseShieldsDiagram({ p }: { p: Palette }) {
  const gates = [
    { x: 28, num: 'G1', title: '类型与单元测试', line1: '挡住：语法错误', line2: '浮点算错钱与边界崩溃', bg: p.blueSoft, color: p.blue, fg: p.blueText },
    { x: 242, num: 'G2', title: '鉴权与注入检查', line1: '挡住：跨租户越权', line2: 'SQL 注入与密钥泄露', bg: p.indigoSoft, color: p.indigo, fg: p.indigoText },
    { x: 456, num: 'G3', title: '独立浏览器实测', line1: '挡住：页面白屏', line2: '空态缺失与手机端溢出', bg: p.amberSoft, color: p.amber, fg: p.amberText },
    { x: 670, num: 'G4', title: '5 分钟冒烟与回滚', line1: '挡住：少环境变量', line2: '回调失败却无人发现', bg: p.emeraldSoft, color: p.emerald, fg: p.emeraldText },
  ];
  return (
    <svg viewBox="0 0 880 210" className="w-full h-auto" role="img" aria-label="上线前四道纵深质量安全防线图">
      <rect x="0" y="0" width="880" height="210" rx="12" fill={p.bg} />
      {gates.map((g, i) => (
        <g key={g.num}>
          <rect x={g.x} y="34" width="182" height="126" rx="10" fill={g.bg} stroke={g.color} strokeWidth="1.5" />
          <text x={g.x + 14} y="62" fontSize="12" fontWeight="700" fill={g.color} fontFamily="ui-monospace, monospace">第 {i + 1} 道门 · {g.num}</text>
          <text x={g.x + 14} y="88" fontSize="14" fontWeight="700" fill={g.fg}>{g.title}</text>
          <text x={g.x + 14} y="114" fontSize="11" fill={p.muted}>{g.line1}</text>
          <text x={g.x + 14} y="132" fontSize="11" fill={p.muted}>{g.line2}</text>
          {i < gates.length - 1 && (
            <line x1={g.x + 182} y1="97" x2={g.x + 214} y2="97" stroke={p.border} strokeWidth="2.5" />
          )}
        </g>
      ))}
      <text x="440" y="186" fontSize="12" fontWeight="600" fill={p.muted} textAnchor="middle">修复成本：G1（1 分钟）  ≪  G2（10 分钟）  ≪  G3（1 小时）  ≪  线上事故（客户流失 + 信任受损）</text>
    </svg>
  );
}

function OpsTopologyDiagram({ p }: { p: Palette }) {
  return (
    <svg viewBox="0 0 880 264" className="w-full h-auto" role="img" aria-label="单机生产部署与恢复拓扑图">
      <rect x="0" y="0" width="880" height="264" rx="12" fill={p.bg} />
      {/* Server boundary */}
      <rect x="200" y="20" width="652" height="170" rx="12" fill={p.cardAlt} stroke={p.border} strokeWidth="1.5" strokeDasharray="6 4" />
      <text x="218" y="42" fontSize="11.5" fontWeight="700" fill={p.muted}>云服务器安全组（仅开放 80 / 443 公网端口，封死 5432 / 3000）</text>

      {/* Public user */}
      <rect x="26" y="76" width="132" height="72" rx="10" fill={p.blueSoft} stroke={p.blue} strokeWidth="1.5" />
      <text x="92" y="108" fontSize="13" fontWeight="700" fill={p.blueText} textAnchor="middle">公网用户</text>
      <text x="92" y="128" fontSize="11" fill={p.muted} textAnchor="middle">HTTPS / 支付回调</text>

      <line x1="158" y1="112" x2="220" y2="112" stroke={p.blue} strokeWidth="2.5" />
      {/* Reverse proxy */}
      <rect x="220" y="72" width="152" height="80" rx="10" fill={p.indigoSoft} stroke={p.indigo} strokeWidth="1.5" />
      <text x="296" y="104" fontSize="13" fontWeight="700" fill={p.indigoText} textAnchor="middle">Caddy / Nginx</text>
      <text x="296" y="126" fontSize="11" fill={p.muted} textAnchor="middle">自动 HTTPS + 反向代理</text>

      <line x1="372" y1="112" x2="418" y2="112" stroke={p.indigo} strokeWidth="2" />
      {/* App container */}
      <rect x="418" y="68" width="186" height="88" rx="10" fill={p.emeraldSoft} stroke={p.emerald} strokeWidth="1.5" />
      <text x="511" y="98" fontSize="13" fontWeight="700" fill={p.emeraldText} textAnchor="middle">Docker 应用容器</text>
      <text x="511" y="118" fontSize="11" fill={p.muted} textAnchor="middle">仅绑 127.0.0.1:3000</text>
      <text x="511" y="138" fontSize="10.5" fill={p.emerald} textAnchor="middle">healthcheck + 自动重启</text>

      <line x1="604" y1="112" x2="648" y2="112" stroke={p.emerald} strokeWidth="2" />
      {/* DB container */}
      <rect x="648" y="68" width="184" height="88" rx="10" fill={p.amberSoft} stroke={p.amber} strokeWidth="1.5" />
      <text x="740" y="98" fontSize="13" fontWeight="700" fill={p.amberText} textAnchor="middle">PostgreSQL 容器</text>
      <text x="740" y="118" fontSize="11" fill={p.muted} textAnchor="middle">仅内网互通（不暴露公网）</text>
      <text x="740" y="138" fontSize="10.5" fill={p.amber} textAnchor="middle">挂载 pgdata 持久化卷</text>

      {/* Bottom bypass lane */}
      <rect x="220" y="206" width="290" height="40" rx="8" fill={p.card} stroke={p.border} />
      <text x="365" y="231" fontSize="11.5" fontWeight="600" fill={p.text} textAnchor="middle">结构化 JSON 日志 + 5xx / 探活告警</text>

      <rect x="530" y="206" width="322" height="40" rx="8" fill={p.card} stroke={p.border} />
      <text x="691" y="231" fontSize="11.5" fontWeight="600" fill={p.text} textAnchor="middle">定时异地快照 + Webhook 死信重放与每日对账</text>
    </svg>
  );
}

const DIAGRAM_EXAMPLE_HOTSPOTS: Record<number, Array<{ label: string; exampleId: string }>> = {
  1: [
    { label: 'L2/L3 端口占用排查', exampleId: 'ex-d1-port-conflict' },
    { label: 'L3 curl 状态码调试', exampleId: 'ex-d1-curl-debug' },
    { label: 'L4 .env 隔离校验', exampleId: 'ex-d1-env-isolation' },
    { label: 'L5 Git 分支与回滚', exampleId: 'ex-d1-git-branch-flow' },
  ],
  2: [
    { label: '1 页精益 PRD', exampleId: 'ex-d2-lean-prd' },
    { label: '做/缓/不做决策表', exampleId: 'ex-d2-non-goals-matrix' },
    { label: '5 个真实访谈提问', exampleId: 'ex-d2-user-interview' },
    { label: '三档定价与毛利测算', exampleId: 'ex-d2-saas-pricing' },
  ],
  3: [
    { label: '多租户 tenant_id 建表', exampleId: 'ex-d3-multitenant-sql' },
    { label: 'Webhook 验签幂等事务', exampleId: 'ex-d3-webhook-idempotent' },
    { label: '原子余额扣减防透支', exampleId: 'ex-d3-db-transaction' },
    { label: '统一错误码契约', exampleId: 'ex-d3-api-error-contract' },
  ],
  4: [
    { label: '五态 UI 完整模板', exampleId: 'ex-d4-five-states-ui' },
    { label: '防抖 + AbortController', exampleId: 'ex-d4-debounce-search' },
    { label: '整数分消除浮点误差', exampleId: 'ex-d4-integer-cents' },
    { label: '前后端双重校验', exampleId: 'ex-d4-dual-validation' },
  ],
  5: [
    { label: 'AGENTS.md 仓库规范', exampleId: 'ex-d5-agents-md' },
    { label: 'Spec 小切片提示词', exampleId: 'ex-d5-spec-slice-prompt' },
    { label: 'Git Worktree 并行隔离', exampleId: 'ex-d5-git-worktree' },
    { label: '6 项独立验收清单', exampleId: 'ex-d5-ai-review-checklist' },
  ],
  6: [
    { label: '相似度阈值与拒答', exampleId: 'ex-d6-rag-refusal-threshold' },
    { label: '结构化 JSON 契约', exampleId: 'ex-d6-rag-json-contract' },
    { label: 'SSE 流式输出与中止', exampleId: 'ex-d6-streaming-sse' },
    { label: 'Token 护栏防注入', exampleId: 'ex-d6-token-budget-guard' },
  ],
  7: [
    { label: '越权 IDOR 验证用例', exampleId: 'ex-d7-idor-test' },
    { label: '参数化防 SQL 注入', exampleId: 'ex-d7-sql-injection-safe' },
    { label: '超时 + 指数退避限流', exampleId: 'ex-d7-rate-limit' },
    { label: '5 分钟上线冒烟清单', exampleId: 'ex-d7-smoke-checklist' },
  ],
  8: [
    { label: 'Caddy 自动 HTTPS', exampleId: 'ex-d8-nginx-https' },
    { label: 'Docker Compose 单机拓扑', exampleId: 'ex-d8-docker-compose' },
    { label: '结构化日志与告警', exampleId: 'ex-d8-structured-log' },
    { label: '死信重放与每日对账', exampleId: 'ex-d8-dlq-reconcile' },
  ],
};

export function DomainVisualSchemaSvg({
  domainId,
  isDark,
  onSelectExample,
}: DomainVisualSchemaSvgProps) {
  const p = usePalette(isDark);
  const meta = DIAGRAM_META[domainId] ?? DIAGRAM_META[1];
  const hotspots = DIAGRAM_EXAMPLE_HOTSPOTS[domainId] ?? [];

  return (
    <figure
      aria-label={meta.title}
      className="rounded-xl p-4 sm:p-5 bg-slate-50/75 dark:bg-slate-950/40 border border-slate-200/85 dark:border-blue-400/20 space-y-3"
    >
      <figcaption className="space-y-0.5">
        <div className="text-sm font-bold text-slate-900 dark:text-white">
          {meta.title}
        </div>
        <div className="text-xs text-slate-500 dark:text-blue-200/75">
          {meta.subtitle}
        </div>
      </figcaption>

      <div className="overflow-x-auto">
        <div className="min-w-[660px]">
          {domainId === 1 && <StackDiagram p={p} />}
          {domainId === 2 && <QuadrantDiagram p={p} />}
          {domainId === 3 && <DualLaneBackendDiagram p={p} />}
          {domainId === 4 && <FiveStatesWireframeDiagram p={p} />}
          {domainId === 5 && <AiParadigmStairsDiagram p={p} />}
          {domainId === 6 && <RagFunnelDiagram p={p} />}
          {domainId === 7 && <DefenseShieldsDiagram p={p} />}
          {domainId === 8 && <OpsTopologyDiagram p={p} />}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-200/70 dark:border-blue-400/15 space-y-2">
        <p className="text-xs text-slate-600 dark:text-blue-200/85 leading-relaxed">
          {meta.note}
        </p>
        {onSelectExample && hotspots.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-500 dark:text-blue-200/70 font-medium mr-1">
              直达对应示例：
            </span>
            {hotspots.map((spot) => (
              <button
                key={spot.exampleId}
                type="button"
                onClick={() => onSelectExample(spot.exampleId)}
                className="px-2.5 py-1 rounded-md font-medium bg-white dark:bg-slate-900/70 border border-slate-200/90 dark:border-blue-400/25 text-blue-700 dark:text-sky-300 hover:border-blue-400 dark:hover:border-sky-300 hover:bg-blue-50 dark:hover:bg-blue-900/40 transition-colors whitespace-nowrap"
              >
                {spot.label} →
              </button>
            ))}
          </div>
        )}
      </div>
    </figure>
  );
}
