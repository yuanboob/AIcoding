import type { ProjectTutorial } from '../types/projectTutorial';

export const BOOKING_TUTORIAL: ProjectTutorial = {
  id: 'booking-queue-verify',
  no: '08',
  title: '预约排队与核销站（防超卖时段锁定与二维码幂等核销）',
  shortTitle: '预约核销站',
  category: '交易与预约核销',
  difficulty: '进阶',
  estimatedTime: '2 个周末',
  tagline: '掌握名额防超卖原子扣减、HMAC 一次性核销码、取消回补状态机与并发压测验收',
  whatYouBuild:
    '从零构建一个可用于门店/沙龙/咨询预约的轻量级全栈核销系统：支持时段库存管理、高并发下零超卖预约锁定、带防伪签名的核销二维码凭证、商家一键扫码幂等核销、超时/取消自动回补名额与并发压力脚本验收。',
  honestScopeNote:
    '本教程为虚构设计演练与本地实战蓝图，非已上线真实门店系统；通知与收款步骤使用本地日志/测试沙箱模拟，生产上线须接入合规支付与真实短信/订阅消息渠道。',
  techStack: ['React 19', 'TypeScript', 'Node.js / Express', 'PostgreSQL', 'Zod', 'HMAC-SHA256'],
  prerequisites: [
    '已完成 #01 或 #05，理解 Express 接口与 PostgreSQL 表设计',
    '本机已安装 Node.js 20+ 与 Docker Desktop（运行 PostgreSQL 16）',
    '了解数据库事务、唯一索引与 HTTP 409 Conflict 语义',
  ],
  accent: 'rose',
  directoryTree: `booking-verify-app/
├── .env.example              # 占位环境变量（禁止提交真实密钥）
├── docker-compose.yml        # 本地 PostgreSQL 16 容器
├── db/
│   └── 001_booking.sql       # 时段库存、预约单、核销流水表与约束
├── src/
│   ├── server.ts             # Express 入口与健康检查
│   ├── db.ts                 # pg 连接池与事务辅助
│   ├── crypto/
│   │   └── ticketToken.ts    # HMAC 核销凭证签发与定时比较验签
│   ├── routes/
│   │   ├── slots.ts          # 查询可约时段与管理员放号
│   │   └── bookings.ts       # 原子预约、幂等取消与核销接口
│   └── web/
│       └── BookingPage.tsx   # 时段选择 + 四状态 + 核销凭证展示
└── scripts/
    └── race-check.mjs        # 20 并发抢最后 1 个名额验证脚本`,
  envExample: `PORT=3001
DATABASE_URL=postgres://postgres:postgres@localhost:5432/booking_demo
TICKET_SIGNING_SECRET=replace-with-32-byte-random-secret
HOLD_TIMEOUT_MINUTES=15`,
  coreSchemaOrConfig: {
    filename: 'db/001_booking.sql',
    language: 'sql',
    note: '关键约束：CHECK (remaining >= 0) 是防止超卖的最后一道物理防线；verify_event_key 保证核销流水只入账一次。',
    code: `CREATE TABLE time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  remaining INTEGER NOT NULL CHECK (remaining >= 0 AND remaining <= capacity),
  price_cents INTEGER NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id UUID NOT NULL REFERENCES time_slots(id),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'checked_in', 'cancelled')),
  ticket_nonce TEXT NOT NULL,
  checked_in_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_slots_merchant_time ON time_slots(merchant_id, starts_at);`,
  },
  steps: [
    {
      stepNo: 1,
      title: '建表与物理防超卖约束（CHECK + 唯一幂等键）',
      goal: '把“名额不为负”和“重复提交不重复下单”下沉到 PostgreSQL 数据库约束层，而不是只靠前端按钮禁用。',
      duration: '20 分钟',
      exactActions: [
        '创建目录 booking-verify-app，初始化 package.json 并安装 express、pg、zod、dotenv 与对应 TypeScript 类型包。',
        '启动本地 PostgreSQL 16 容器，新建数据库 booking_demo。',
        '执行 db/001_booking.sql，并插入 2 条演示时段（其中一条 capacity=1, remaining=1 用于后续并发抢号验证）。',
        '使用 psql 验证手动把 remaining 改写为 -1 会被数据库直接拒绝。',
      ],
      codeSnippet: {
        filename: 'db/seed.sql',
        language: 'sql',
        explain: '用固定测试 UUID 写入可重复执行的种子数据，方便每次压测前一键复位库存。',
        code: `INSERT INTO time_slots (id, merchant_id, title, starts_at, capacity, remaining, price_cents)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '体验咨询 · 下午场', now() + interval '1 day', 1, 1, 9900),
  ('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '深度评审 · 晚间场', now() + interval '2 days', 5, 5, 19900)
ON CONFLICT (id) DO UPDATE
SET remaining = EXCLUDED.capacity;`,
      },
      aiPrompt: `请根据 booking-verify-app/db/001_booking.sql 生成 docker-compose.yml（PostgreSQL 16 + pg_isready 健康检查）与 src/db.ts（导出 pool 和 withTransaction 事务封装）。禁止硬编码生产密码，全部读取 process.env.DATABASE_URL。`,
      verifyCommandOrCheck: 'psql "$DATABASE_URL" -f db/001_booking.sql -f db/seed.sql && psql "$DATABASE_URL" -c "SELECT id, remaining FROM time_slots;"',
      expectedOutput: '返回 2 行记录，其中体验咨询场 remaining=1、深度评审场 remaining=5。',
      pitfalls: [
        {
          symptom: '尝试插入 remaining=-1 时居然成功了',
          cause: '建表时漏写了 CHECK (remaining >= 0) 约束，只在后端 if 判断里拦截。',
          fix: '补上 ALTER TABLE time_slots ADD CONSTRAINT chk_remaining_non_neg CHECK (remaining >= 0); 作为底层兜底。',
        },
      ],
      knowledgeIds: ['d6-k2', 'mig-k-orm-migration'],
    },
    {
      stepNo: 2,
      title: '原子扣减库存与幂等预约接口（POST /api/bookings）',
      goal: '消除“先 SELECT 查余量再 UPDATE”的经典竞态条件，做到同一用户重试不重单、多用户抢最后 1 个名额绝对不超卖。',
      duration: '30 分钟',
      exactActions: [
        '用 Zod 校验 slotId（UUID）、customerName、customerPhone 与请求头 Idempotency-Key。',
        '在事务内先按 idempotency_key 查是否已存在预约单；若存在则直接返回原订单（HTTP 200）。',
        '执行单条原子 SQL：UPDATE time_slots SET remaining = remaining - 1 WHERE id = $1 AND remaining > 0 RETURNING id, title。',
        '若 rowCount === 0，回滚事务并返回 HTTP 409 { error: "SLOT_FULL" }；成功则插入 bookings 并生成 ticket_nonce。',
      ],
      codeSnippet: {
        filename: 'src/routes/bookings.ts',
        language: 'ts',
        explain: 'PostgreSQL 会对满足 WHERE 的行自动加行级锁，并发请求必须排队执行减 1，只有一个请求能看到 remaining > 0。',
        code: `import { randomBytes } from 'node:crypto';
import type { Pool } from 'pg';

export async function createAtomicBooking(
  pool: Pool,
  input: { slotId: string; name: string; phone: string; idempotencyKey: string }
) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query(
      'SELECT * FROM bookings WHERE idempotency_key = $1',
      [input.idempotencyKey]
    );
    if (existing.rowCount) {
      await client.query('COMMIT');
      return { kind: 'existing' as const, booking: existing.rows[0] };
    }

    const dec = await client.query(
      \`UPDATE time_slots
          SET remaining = remaining - 1
        WHERE id = $1 AND remaining > 0
      RETURNING id, title, starts_at, price_cents\`,
      [input.slotId]
    );
    if (dec.rowCount === 0) {
      await client.query('ROLLBACK');
      return { kind: 'full' as const };
    }

    const nonce = randomBytes(16).toString('hex');
    const inserted = await client.query(
      \`INSERT INTO bookings (slot_id, customer_name, customer_phone, idempotency_key, status, ticket_nonce)
       VALUES ($1, $2, $3, $4, 'confirmed', $5)
       RETURNING id, slot_id, status, ticket_nonce, created_at\`,
      [input.slotId, input.name, input.phone, input.idempotencyKey, nonce]
    );
    await client.query('COMMIT');
    return { kind: 'created' as const, booking: inserted.rows[0] };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}`,
      },
      aiPrompt: `请在 src/routes/bookings.ts 外层挂载 Express Router：POST /api/bookings，要求读取 req.header('Idempotency-Key')（缺失返回 400），用 Zod 校验 body，调用 createAtomicBooking，并把 kind==='full' 映射为 HTTP 409。注意捕获唯一约束 23505 并发重试冲突。`,
      verifyCommandOrCheck: 'curl -i -X POST http://localhost:3001/api/bookings -H "Content-Type: application/json" -H "Idempotency-Key: demo-1" -d \'{"slotId":"22222222-2222-2222-2222-222222222222","name":"张三","phone":"13800138000"}\'',
      expectedOutput: '首次返回 201 含 ticket_nonce；用完全相同的 Idempotency-Key 再发一次返回 200 且剩余名额不再减少。',
      pitfalls: [
        {
          symptom: '两个请求带相同 Idempotency-Key 同时打进来，第二个报 500 唯一索引冲突',
          cause: '两次 SELECT existing 都未命中，同时 INSERT 触发 PostgreSQL 错误码 23505。',
          fix: '捕获 err.code === "23505" 后回滚并重新 SELECT 该 idempotency_key 对应的已有记录返回 200。',
        },
      ],
      knowledgeIds: ['concept-25', 'mig-k-http-codes', 'mig-k-schema-errors'],
    },
    {
      stepNo: 3,
      title: '签发防伪核销凭证（HMAC-SHA256 + timingSafeEqual）',
      goal: '避免直接把可枚举的 booking_id 当作核销码暴露给前端或二维码，防止恶意扫号提前核销他人预约。',
      duration: '20 分钟',
      exactActions: [
        '新建 src/crypto/ticketToken.ts，使用 process.env.TICKET_SIGNING_SECRET（缺失时启动即报错退出）。',
        '凭证格式设计为 base64url(bookingId.nonce.hmacSig)，只放非敏感标识与签名。',
        '验签时使用 crypto.timingSafeEqual 比较字节缓冲区长度与内容，防止时序攻击。',
        '为凭证写入单独的单元测试：篡改任意 1 个字符必须验签失败。',
      ],
      codeSnippet: {
        filename: 'src/crypto/ticketToken.ts',
        language: 'ts',
        explain: '用服务端密钥对 bookingId 与随机 nonce 计算 HMAC，拿到真实凭证的人才能触发核销，猜到自增 ID 毫无用处。',
        code: `import { createHmac, timingSafeEqual } from 'node:crypto';

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function issueTicketToken(bookingId: string, nonce: string, secret: string): string {
  const payload = \`\${bookingId}.\${nonce}\`;
  return \`\${payload}.\${sign(payload, secret)}\`;
}

export function verifyTicketToken(
  token: string,
  secret: string
): { bookingId: string; nonce: string } | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [bookingId, nonce, providedSig] = parts;
  if (!bookingId || !nonce || !providedSig) return null;

  const expected = Buffer.from(sign(\`\${bookingId}.\${nonce}\`, secret));
  const actual = Buffer.from(providedSig);
  if (expected.length !== actual.length) return null;
  if (!timingSafeEqual(expected, actual)) return null;
  return { bookingId, nonce };
}`,
      },
      aiPrompt: `请为 src/crypto/ticketToken.ts 编写 node:test 单元测试：覆盖正常签发验签通过、篡改 bookingId 失败、篡改签名失败、格式缺失失败，以及空密钥拒绝启动。`,
      verifyCommandOrCheck: 'npx tsx --test src/crypto/ticketToken.test.ts',
      expectedOutput: '全部 4 项断言通过，exit code 为 0。',
      pitfalls: [
        {
          symptom: '调用 timingSafeEqual 时抛出 RangeError: Input buffers must have the same byte length',
          cause: '外部传入的篡改签名长度与预期 HMAC 长度不一致，直接传入导致抛异常变 500。',
          fix: '务必先比较 expected.length !== actual.length，不等直接返回 null。',
        },
      ],
      knowledgeIds: ['d8-k5', 'd6-k3'],
    },
    {
      stepNo: 4,
      title: '商家幂等核销与取消自动回补状态机',
      goal: '保证一张券只能被核销一次、已核销的预约不可再取消退款、已取消的预约回补库存绝不重复 +1。',
      duration: '25 分钟',
      exactActions: [
        '实现 POST /api/bookings/verify：先验签 token，再用单条条件 UPDATE ... WHERE id=$1 AND ticket_nonce=$2 AND status=\'confirmed\' SET status=\'checked_in\', checked_in_at=now()。',
        '若更新 0 行，再查当前状态精准返回：已核销返回 409 ALREADY_CHECKED_IN、已取消返回 409 CANCELLED。',
        '实现 POST /api/bookings/:id/cancel：必须在同一事务里先条件改写 status=\'cancelled\' WHERE status=\'confirmed\'，成功更新 1 行才执行 time_slots.remaining + 1。',
        '补充日志记录 booking_id、操作人 merchant_id 与结果状态（禁止打印完整手机号或签名密钥）。',
      ],
      codeSnippet: {
        filename: 'src/routes/bookings.ts',
        language: 'ts',
        explain: '取消与库存回补绑定在同一事务且用 status=\'confirmed\' 做闸口，即使连点 5 次取消也只会回补 1 个名额。',
        code: `export async function cancelBookingAndRestoreSlot(pool: Pool, bookingId: string) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const cancelled = await client.query(
      \`UPDATE bookings
          SET status = 'cancelled', cancelled_at = now()
        WHERE id = $1 AND status = 'confirmed'
      RETURNING slot_id\`,
      [bookingId]
    );
    if (cancelled.rowCount === 0) {
      await client.query('ROLLBACK');
      return { ok: false as const, reason: 'NOT_CANCELLABLE' as const };
    }
    await client.query(
      \`UPDATE time_slots
          SET remaining = LEAST(capacity, remaining + 1)
        WHERE id = $1\`,
      [cancelled.rows[0].slot_id]
    );
    await client.query('COMMIT');
    return { ok: true as const };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}`,
      },
      aiPrompt: `请补充 POST /api/bookings/verify 接口（需校验商家会话 merchant_id），使用条件 UPDATE 把 confirmed 改为 checked_in；若重复核销返回 HTTP 409 并附带 checked_in_at 时间戳供店员确认。`,
      verifyCommandOrCheck: '连续两次调用取消接口并查询 time_slots.remaining',
      expectedOutput: '首次取消返回 200 且库存 +1；第二次取消返回 409 NOT_CANCELLABLE 且库存不再变化。',
      pitfalls: [
        {
          symptom: '用户疯狂连点“取消预约”按钮，导致门店名额从 5 变成 8',
          cause: '没有检查 UPDATE bookings WHERE status=\'confirmed\' 的 rowCount，每次请求都无条件给 remaining + 1。',
          fix: '状态机变更必须原子检查前置状态；只有 rowCount === 1 才回补，并用 LEAST(capacity, remaining + 1) 双保险。',
        },
      ],
      knowledgeIds: ['concept-25', 'mig-k-structured-logs', 'd6-k1'],
    },
    {
      stepNo: 5,
      title: '前端时段预约、四状态交互与核销码展示页',
      goal: '为用户打造“选时段 → 防抖提交 → 展示凭证与状态”的顺滑页面，同时覆盖加载中/空时段/名额已满/网络失败四状态。',
      duration: '25 分钟',
      exactActions: [
        '在 BookingPage.tsx 用 React 拉取可约时段，显示剩余名额（如“余 1 名额”/“已约满”禁用态）。',
        '每次打开表单生成稳定的 idempotencyKey（crypto.randomUUID()），提交失败重试时复用同一个 Key。',
        '处理 HTTP 409 SLOT_FULL 时给出友好提示“手慢一步，该时段刚被约满”，并自动刷新最新余量。',
        '预约成功后展示核销码字符串（可复制），并附带取消预约的两段式确认按钮。',
      ],
      codeSnippet: {
        filename: 'src/web/BookingPage.tsx',
        language: 'tsx',
        explain: '前端重试时复用同一个 Idempotency-Key，即使弱网超时重发也不会给用户生成两笔预约单。',
        code: `async function submitBooking(slotId: string, name: string, phone: string, idempotencyKey: string) {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ slotId, name, phone }),
  });
  if (res.status === 409) {
    throw new Error('SLOT_FULL');
  }
  if (!res.ok) {
    throw new Error('REQUEST_FAILED');
  }
  return res.json() as Promise<{ id: string; ticketToken: string; status: string }>;
}`,
      },
      aiPrompt: `请编写 BookingPage.tsx（使用 Tailwind CSS，禁止 window.alert/confirm）：包含加载骨架屏、空时段提示、错误重试按钮、409 已约满自动刷新，以及预约成功后带状态标签（已确认/已核销/已取消）的凭证卡片。`,
      verifyCommandOrCheck: '打开页面预约 1 个时段后断网点提交，恢复网络点重试',
      expectedOutput: '重试不会扣掉 2 个名额；手动将数据库 remaining 置 0 后点击预约能正确显示“已约满”并刷新。',
      pitfalls: [
        {
          symptom: '用户在地铁里点提交超时又点了一次，系统多扣了 1 个名额',
          cause: '每次 onClick 内部重新调用 randomUUID() 生成新的 Idempotency-Key，失去了防重效果。',
          fix: 'Idempotency-Key 应在打开表单或切换目标时段时生成并存入 state，直到本次提交成功才重置。',
        },
      ],
      knowledgeIds: ['d5-k4', 'q-k-form-validation', 'd5-k2'],
    },
    {
      stepNo: 6,
      title: '20 并发抢号脚本压测与上线前回归清单',
      goal: '用客观可复现的并发脚本证明系统真的“零超卖”，而不是靠嘴巴说“事务应该没问题”。',
      duration: '20 分钟',
      exactActions: [
        '重置 seed 数据，使体验咨询场 remaining = 1。',
        '运行 scripts/race-check.mjs，使用 Promise.all 同时发出 20 个不同 Idempotency-Key 的预约请求。',
        '核对 HTTP 状态码分布：必须恰有 1 个 201、19 个 409、0 个 500。',
        '回查数据库：time_slots.remaining 必须等于 0，bookings 中该时段记录数必须等于 1。',
      ],
      codeSnippet: {
        filename: 'scripts/race-check.mjs',
        language: 'js',
        explain: '真正的防超卖验收需要真并发压测：同时发出 20 个请求，用 assert 严格检查刚好成功 1 单。',
        code: `import assert from 'node:assert/strict';

const SLOT_ID = '11111111-1111-1111-1111-111111111111';
const results = await Promise.all(
  Array.from({ length: 20 }, (_, i) =>
    fetch('http://localhost:3001/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': \`race-\${Date.now()}-\${i}\`,
      },
      body: JSON.stringify({
        slotId: SLOT_ID,
        name: \`测试用户\${i}\`,
        phone: \`1380000\${String(i).padStart(4, '0')}\`,
      }),
    }).then((r) => r.status)
  )
);

const okCount = results.filter((s) => s === 201).length;
const fullCount = results.filter((s) => s === 409).length;
console.log({ okCount, fullCount, total: results.length });
assert.equal(okCount, 1, '只能有 1 人抢到最后 1 个名额');
assert.equal(fullCount, 19, '其余 19 人必须返回 409 SLOT_FULL');`,
      },
      aiPrompt: `请把 scripts/race-check.mjs 扩展为完整回归脚本：1）先执行 seed 重置库存；2）跑 20 并发抢 1；3）用返回的 ticketToken 连续核销 2 次确认第 2 次返回 409；4）输出通过/失败摘要并以非 0 状态码退出失败场景。`,
      verifyCommandOrCheck: 'psql "$DATABASE_URL" -f db/seed.sql && node scripts/race-check.mjs',
      expectedOutput: '终端输出 { okCount: 1, fullCount: 19, total: 20 } 且 exit code 为 0。',
      pitfalls: [
        {
          symptom: '并发测试中出现 2 个以上 201，或出现 500 连接池耗尽',
          cause: '扣减逻辑仍为先 SELECT 后 UPDATE，或 pg Pool max 过大/未释放 client.release()。',
          fix: '确认 finally 里调用 client.release()，并严格使用带 remaining > 0 条件的单条 UPDATE 语句。',
        },
      ],
      knowledgeIds: ['d8-k1', 'd6-k6', 'd8-k6'],
    },
  ],
  finalChecklist: [
    'time_slots 表具备 CHECK (remaining >= 0 AND remaining <= capacity) 数据库物理约束',
    '预约接口使用单条原子条件 UPDATE 且支持 Idempotency-Key 防重',
    '核销凭证使用 HMAC-SHA256 签名并通过 timingSafeEqual 验签',
    '取消回补与商家核销均基于前置状态 confirmed 做原子切换',
    '20 并发抢最后 1 个名额压测结果严格为 1×201 / 19×409 / 0×500',
    '日志未打印完整手机号、TICKET_SIGNING_SECRET 或数据库密码',
  ],
  nextExtensions: [
    '增加 15 分钟未支付自动释放锁定名额的定时回收任务（带状态闸口防误释放）',
    '对接真实支付回调（参考 #01 的 rawBody 验签幂等入账）实现定金预约',
    '为核销页加入扫码枪/摄像头 QR 解析与离线弱网提示',
  ],
};
