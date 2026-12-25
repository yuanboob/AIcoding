import type { ProjectTutorial } from '../types/projectTutorial';

export const MORE_PROJECT_TUTORIALS: ProjectTutorial[] = [
  {
    id: 'markdown-portfolio-blog',
    no: '03',
    title: '个人作品集与 Markdown 技术博客（零后端首站）',
    shortTitle: '作品集与博客',
    category: '静态内容站',
    difficulty: '入门',
    estimatedTime: '1 个下午（3–4 小时）',
    tagline: '不用服务器和数据库，写 Markdown 就自动生成带 SEO、RSS、暗黑模式和全球 HTTPS 的个人网站。',
    whatYouBuild:
      '你将用 Astro 搭建一个零后端、秒开、手机端适配良好的个人作品集与 Markdown 技术博客，自带 Frontmatter 文章校验、OpenGraph 社交分享卡片、Sitemap/RSS 与 Git 推送自动上线流水线。',
    honestScopeNote:
      '本教程为纯静态站点蓝图，免费托管在 Cloudflare Pages / Vercel 即可上线；若需评论区或访问统计，建议后期按需挂载第三方无追踪轻量方案。',
    techStack: ['Astro 4/5', 'Markdown + Frontmatter', 'Tailwind CSS', 'Zod Schema', 'Cloudflare Pages / Vercel'],
    prerequisites: [
      '已安装 Node.js 20+、Git 和 VS Code',
      '有一个免费的 GitHub 账号（用于推送代码并自动触发部署）',
    ],
    accent: 'emerald',
    directoryTree: `my-site/
├── astro.config.mjs          # 配置 site 正式域名、Sitemap 集成
├── package.json
├── public/
│   ├── og-default.png        # 1200×630 默认社交分享图
│   └── robots.txt
└── src/
    ├── content/
    │   ├── config.ts         # 用 Zod 强校验每篇文章的 title/date/tags
    │   └── blog/
    │       └── first-post.md # Markdown 文章（带 Frontmatter 头部）
    ├── layouts/
    │   └── BaseLayout.astro  # 统一 <title> / meta / OG / 暗黑模式
    └── pages/
        ├── index.astro       # 个人简介 + 精选项目卡片
        ├── blog/
        │   ├── index.astro   # 文章列表页（按发布时间倒序）
        │   └── [slug].astro  # 动态生成的静态文章详情页
        └── rss.xml.ts        # 自动生成的 RSS 订阅源`,
    envExample: `# 纯静态站点几乎不需要密钥！仅放公开站点 URL
PUBLIC_SITE_URL=https://example.com
PUBLIC_AUTHOR_NAME=YourName`,
    coreSchemaOrConfig: {
      filename: 'src/content/config.ts',
      language: 'ts',
      note: '写错日期格式或忘填摘要？构建阶段立刻报错拦住，防止上线空标题页面。',
      code: `import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(2).max(80),
    description: z.string().min(10).max(160),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };`,
    },
    steps: [
      {
        stepNo: 1,
        title: '用 Astro 初始化零后端内容站',
        duration: '15 分钟',
        goal: '3 分钟内看到本地跑起来的站点，并理解“构建成纯 HTML/CSS”为什么最适合新人首站。',
        exactActions: [
          '在终端运行 npm create astro@latest my-site，模板选 Empty / Minimal，开启 TypeScript strict。',
          '进入目录执行 npx astro add tailwind sitemap，一次性接好样式与站点地图。',
          '运行 npm run dev，在浏览器打开提示的 http://localhost:4321。',
        ],
        codeSnippet: {
          filename: 'astro.config.mjs',
          language: 'js',
          explain: '提前填好 site 正式域名，sitemap 和 RSS 生成器才能输出正确的绝对 URL。',
          code: `import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://your-domain.example',
  integrations: [tailwind(), sitemap()],
});`,
        },
        aiPrompt: `请帮我检查 Astro 项目的 package.json 与 astro.config.mjs，并为我添加一个只输出公开已发布文章（draft === false）的 src/pages/rss.xml.ts 示例。`,
        verifyCommandOrCheck: 'npm run dev',
        expectedOutput: '终端输出 Local http://localhost:4321/ 且浏览器正常渲染无报错。',
        pitfalls: [
          {
            symptom: '运行 npm run build 报 Invalid URL on sitemap',
            cause: 'astro.config.mjs 里漏配或写错了 site 字段（缺少 https://）。',
            fix: '确保 site 填写完整带协议域名，例如 https://my-site.pages.dev。',
          },
        ],
        knowledgeIds: ['d2-k1', 'd2-k2', 'd2-k9', 'd9-k2'],
      },
      {
        stepNo: 2,
        title: '建立 Markdown 文章集合与强校验',
        duration: '20 分钟',
        goal: '以后只需丢进一个 .md 文件，网站就自动多出一篇文章并校验标题、日期与草稿状态。',
        exactActions: [
          '创建 src/content/config.ts 粘贴顶部 Zod Schema。',
          '创建第一篇文章 src/content/blog/first-post.md，顶部用 --- 包裹 Frontmatter。',
          '在博客列表页用 getCollection("blog", ({ data }) => !data.draft) 过滤掉草稿文章。',
        ],
        codeSnippet: {
          filename: 'src/content/blog/first-post.md',
          language: 'md',
          explain: 'Frontmatter 就是文章的“结构化身份证”，让列表页、SEO 和 RSS 共享同一份源数据。',
          code: `---
title: "我用周末搭起了第一个静态博客"
description: "记录从空目录到自动部署上线 HTTPS 的完整踩坑与收获。"
pubDate: 2026-01-15
tags: ["前端", "建站"]
draft: false
---

## 为什么选静态站？

没有服务器运维账单，访问速度快，文章全存在自己的 Git 仓库里。`,
        },
        aiPrompt: `请帮我写 src/pages/blog/index.astro 和 src/pages/blog/[slug].astro，要求：
1. 文章列表按 pubDate 降序排列。
2. 过滤 draft === true 的草稿。
3. 使用 Tailwind prose 样式让正文行宽控制在易读的 65–72 字符。`,
        verifyCommandOrCheck: 'npm run build',
        expectedOutput: '构建成功并在 dist/blog/first-post/index.html 生成真实静态 HTML 文件。',
        pitfalls: [
          {
            symptom: '文章中文文件名在部分平台部署后打开 404',
            cause: '部分 CDN 对中文/空格 URL 编码处理不一致。',
            fix: 'Markdown 文件名一律使用英文小写短横线（kebab-case），如 first-post.md。',
          },
        ],
        knowledgeIds: ['q-k-markdown', 'd5-k1', 'd8-k2'],
      },
      {
        stepNo: 3,
        title: '打造 BaseLayout 与 SEO / 社交分享卡片',
        duration: '25 分钟',
        goal: '把网站链接发到微信/X/飞书时能自动显示清晰的标题、摘要和封面图，而不是一片空白。',
        exactActions: [
          '新建 src/layouts/BaseLayout.astro，接收 title、description、ogImage 属性。',
          '补齐 canonical、meta description、og:title、og:description、og:image 标签。',
          '在 public/ 放入一张 1200×630 的默认分享图 og-default.png（压缩到 200KB 内）。',
        ],
        codeSnippet: {
          filename: 'src/layouts/BaseLayout.astro',
          language: 'md',
          explain: '统一的 Layout 让首页、作品集与每篇文章自动继承完整的 SEO 元信息与移动端 viewport。',
          code: `---
interface Props { title: string; description: string; image?: string }
const { title, description, image = '/og-default.png' } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site);
const ogImg = new URL(image, Astro.site);
---
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={ogImg} />
  </head>
  <body class="bg-slate-50 text-slate-900 min-h-screen">
    <main class="max-w-3xl mx-auto px-5 py-10"><slot /></main>
  </body>
</html>`,
        },
        aiPrompt: `请帮我检查 BaseLayout.astro 的语义化标签（header/nav/main/footer）和颜色对比度，并加上一个跳过导航直达正文的无障碍 skip-link。`,
        verifyCommandOrCheck: 'npm run build && grep -n "og:image" dist/index.html',
        expectedOutput: 'HTML 中包含完整的 https://... 绝对路径 og:image 与 canonical 标签。',
        pitfalls: [
          {
            symptom: '社交平台抓取不到分享封面图',
            cause: 'og:image 写了相对路径 /og-default.png，爬虫解析失败。',
            fix: '用 new URL(image, Astro.site) 输出完整 https:// 绝对地址。',
          },
        ],
        knowledgeIds: ['d10-k6', 'd5-k7', 'd5-k8'],
      },
      {
        stepNo: 4,
        title: '制作作品集卡片与移动端响应式首页',
        duration: '25 分钟',
        goal: '让访客 5 秒内看清“你是谁、做过什么、怎么联系你”，手机和电脑端都整齐克制。',
        exactActions: [
          '创建 src/data/projects.ts 存放 3–6 个真实或练习项目（含标题、解决的问题、技术栈、演示/源码链接）。',
          '在 index.astro 用 CSS Grid 实现桌面 2 列、手机 1 列的卡片排版。',
          '外链统一加 rel="noopener noreferrer"，避免安全警告。',
        ],
        codeSnippet: {
          filename: 'src/data/projects.ts',
          language: 'ts',
          explain: '数据与视图分离，以后新增项目只需往数组追加一条对象。',
          code: `export interface PortfolioProject {
  title: string;
  summary: string;
  stack: string[];
  repoUrl: string;
  demoUrl?: string;
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    title: '团长订单助手（演练）',
    summary: '把微信群接龙拆成结构化订单并校验整数分金额。',
    stack: ['TypeScript', 'PostgreSQL', 'React'],
    repoUrl: 'https://github.com/yourname/order-assistant',
  },
];`,
        },
        aiPrompt: `请帮我设计一个克制、高留白的 Astro 首页 index.astro，包含：一句话自我介绍 + 作品集 2 列响应式卡片 + 最新 3 篇文章列表 + 底部邮箱/GitHub 联系方式。不要花哨动画和满屏霓虹渐变。`,
        verifyCommandOrCheck: '打开浏览器 DevTools 切到手机视口 390×844 检查首页与文章页',
        expectedOutput: '页面无横向滚动条，文字清晰易读，所有链接可正常跳转无 404。',
        pitfalls: [
          {
            symptom: '首页塞了一张 5MB 原始手机照片，打开转圈 6 秒',
            cause: '图片未压缩且未指定宽高造成布局跳动（CLS）。',
            fix: '压缩为 WebP（单张 < 200KB）并显式写 width/height 属性与 loading="lazy"。',
          },
        ],
        knowledgeIds: ['d5-k3', 'd5-k5', 'd5-k7', 'mig-k-css-layout'],
      },
      {
        stepNo: 5,
        title: '推送 GitHub 并自动部署 HTTPS 站点',
        duration: '20 分钟',
        goal: '实现“本地 git push -> 1 分钟内全球 HTTPS 自动更新”，告别手动 FTP 传文件。',
        exactActions: [
          '在 GitHub 新建空仓库 my-site，将本地代码 push 到 main 分支。',
          '登录 Cloudflare Pages（或 Vercel），选择 Connect to Git -> 选中 my-site。',
          '构建命令填 npm run build，输出目录填 dist，点击部署。',
          '若买了自定义域名，在托管后台绑定并在 DNS 添加 CNAME 记录等待 HTTPS 自动签发。',
        ],
        codeSnippet: {
          filename: 'deploy-commands.sh',
          language: 'bash',
          explain: '日常发新文章只需 3 条 Git 命令，CI 会自动重建并无缝切换新版本。',
          code: `git status
git add src/content/blog/new-post.md
git commit -m "post: publish new article"
git push origin main`,
        },
        aiPrompt: `请帮我写一份 GitHub 仓库 README.md，说明如何在本地预览、新增 Markdown 文章、以及推送后自动部署的流程。`,
        verifyCommandOrCheck: '打开部署平台给出的 https://*.pages.dev 链接并检查浏览器地址栏小锁图标',
        expectedOutput: 'HTTPS 证书正常生效，首页、文章详情页、/rss.xml 和 /sitemap-index.xml 均可访问（HTTP 200）。',
        pitfalls: [
          {
            symptom: '绑完域名打不开，浏览器提示 DNS_PROBE_FINISHED_NXDOMAIN',
            cause: 'DNS 解析还未生效，或 CNAME 主机记录多填了域名本身。',
            fix: '等待 5–30 分钟 DNS 传播；用 dig your-domain.com 或在线 DNS 工具核对 CNAME 指向。',
          },
        ],
        knowledgeIds: ['d2-k5', 'd2-k8', 'd9-k2', 'd9-k3'],
      },
      {
        stepNo: 6,
        title: '上线前体检与数据可迁移验证',
        duration: '15 分钟',
        goal: '确保图片、链接、RSS 与 Lighthouse 性能达标，且文章资产永远握在自己手里。',
        exactActions: [
          '在 Chrome DevTools -> Lighthouse 跑一次移动端检测（重点看 Performance / Accessibility / SEO）。',
          '检查不存在失效死链、草稿文章未泄露到生产 dist/。',
          '确认所有内容都是纯 Markdown，未来随时可以 10 分钟迁去 Hugo / Next.js。',
        ],
        codeSnippet: {
          filename: 'check-no-draft.sh',
          language: 'bash',
          explain: '上线前快速扫描构建目录，确认标记 draft: true 的私密草稿没有被误发布。',
          code: `npm run build
ls -la dist/blog/
curl -I https://your-domain.example/rss.xml`,
        },
        aiPrompt: `请根据我的 Lighthouse 报告分数，帮我列出 3 个投入产出比最高的性能与 SEO 优化项。`,
        verifyCommandOrCheck: 'npm run build && ls dist/blog/',
        expectedOutput: 'dist/blog/ 中仅包含已发布文章目录，Lighthouse SEO & 无障碍均 ≥ 90。',
        pitfalls: [
          {
            symptom: '过度沉迷把某付费建站平台的私有数据库当唯一原稿',
            cause: '未来涨价或停服时很难导出干净排版与图片路径。',
            fix: '坚持把 Markdown 原稿与图片放进自己的 Git 仓库作为单一事实来源。',
          },
        ],
        knowledgeIds: ['q-k-exit-migration', 'd8-k2', 'd10-k6'],
      },
    ],
    finalChecklist: [
      '已配置真实 site 域名、canonical、OG 标题/描述/封面图',
      '草稿（draft: true）在构建产物 dist/ 中已过滤不可访问',
      '手机 390px 视口无横向滚动，图片已压缩并加 alt 描述',
      '推送 main 分支可自动触发 HTTPS 部署',
      '所有文章原稿均为本地 Git 管理的 Markdown，可随时迁移',
    ],
    nextExtensions: [
      '加上全文离线搜索（Pagefind，无需后端服务器即可搜全站文章）',
      '接一个轻量暗黑/浅色主题切换开关并记忆在 localStorage',
      '用 GitHub Actions 定期跑死链检查（link checker）',
    ],
  },

  {
    id: 'chrome-mv3-clipper',
    no: '04',
    title: '网页划词收藏与摘要扩展（Chrome MV3 插件）',
    shortTitle: '划词收藏扩展',
    category: '浏览器扩展',
    difficulty: '入门',
    estimatedTime: '1 个周末（4–6 小时）',
    tagline: '掌握完全不同的端侧形态：Manifest V3 权限最小化、Content Script 通信、Side Panel 与本地持久化。',
    whatYouBuild:
      '你将开发一个真正装进 Chrome/Edge 的效率扩展：在任意网页划选文字或点右键“收藏片段”，自动保存来源标题/URL/时间戳到 chrome.storage.local，在侧边栏搜索管理、导出 Markdown，并预留安全的 AI 摘要代理接口。',
    honestScopeNote:
      '本教程重点跑通纯本地无后端的 MV3 插件架构；AI 一键摘要功能需通过你自己的服务端代理转发，严禁把模型 API Key 打包进浏览器扩展代码中！',
    techStack: ['Chrome Extension MV3', 'TypeScript', 'Side Panel API', 'Content Script', 'chrome.storage.local'],
    prerequisites: [
      '桌面版 Chrome 或 Edge 浏览器',
      '已安装 Node.js 20+（用于编译 TypeScript，也可用纯 JS 直接加载调试）',
      '了解 JSON 与 Chrome DevTools 基础操作',
    ],
    accent: 'amber',
    directoryTree: `web-clipper-ext/
├── manifest.json             # MV3 清单（严守最小权限原则）
├── package.json
├── dist/                     # 编译输出目录（在 chrome://extensions 加载此目录）
└── src/
    ├── background.ts         # Service Worker：注册右键菜单、消息中转、写存储
    ├── content.ts            # 注入网页读取 window.getSelection() 选中文本
    ├── sidepanel.html        # 侧边栏入口页面
    ├── sidepanel.ts          # 列表渲染、搜索、删除与一键导出 Markdown
    └── types.ts              # 统一 ClipItem 类型与消息协议`,
    envExample: `# 扩展本身不允许包含任何密钥！
# 若开启可选“AI 摘要”，请在你的独立后端配置：
SUMMARY_API_PROXY_URL=https://api.your-domain.example/v1/summarize`,
    coreSchemaOrConfig: {
      filename: 'manifest.json',
      language: 'json',
      note: 'MV3 安全铁律：只申请用到的 activeTab / contextMenus / storage / sidePanel，不要随手写 <all_urls> 和 eval。',
      code: `{
  "manifest_version": 3,
  "name": "划词灵感收藏夹",
  "version": "1.0.0",
  "description": "选中网页文本一键收藏到本地侧边栏，支持搜索与导出 Markdown。",
  "permissions": ["storage", "contextMenus", "activeTab", "sidePanel"],
  "background": {
    "service_worker": "background.js",
    "type": "module"
  },
  "side_panel": {
    "default_path": "sidepanel.html"
  },
  "action": {
    "default_title": "打开收藏侧边栏"
  }
}`,
    },
    steps: [
      {
        stepNo: 1,
        title: '创建 Manifest V3 与加载未打包扩展',
        duration: '15 分钟',
        goal: '在 Chrome 中成功装上自己的第一个图标，并学会查看 Service Worker 报错日志。',
        exactActions: [
          '新建目录 web-clipper-ext，放入 manifest.json、空的 background.js 与简单 sidepanel.html。',
          '浏览器地址栏输入 chrome://extensions，打开右上角“开发者模式”。',
          '点击“加载已解压的扩展程序”，选择包含 manifest.json 的目录。',
        ],
        codeSnippet: {
          filename: 'src/types.ts',
          language: 'ts',
          explain: '给背景脚本与侧边栏定义共享消息/数据契约，避免两边字段名写歪。',
          code: `export interface ClipItem {
  id: string;
  text: string;
  pageTitle: string;
  pageUrl: string;
  tags: string[];
  createdAt: string;
}

export const CLIPS_STORAGE_KEY = 'saved_clips_v1';`,
        },
        aiPrompt: `请帮我写一个极简 build 脚本（使用 esbuild 或 tsc）把 src/background.ts 与 src/sidepanel.ts 打包到 dist/ 并自动复制 manifest.json 与 sidepanel.html。`,
        verifyCommandOrCheck: '打开 chrome://extensions -> 找到“划词灵感收藏夹” -> 点击“Service Worker”检查控制台',
        expectedOutput: '扩展卡片显示无“错误”红字按钮，点击“Service Worker”能打开独立 DevTools 控制台。',
        pitfalls: [
          {
            symptom: '提示 Manifest file is missing or unreadable',
            cause: '选成了外层父目录而非包含 manifest.json 的目录（通常是 dist/）。',
            fix: '确保加载的文件夹根部直接能看到 manifest.json。',
          },
          {
            symptom: '在 manifest.json 里申请了 <all_urls> 被审核打回',
            cause: '右键菜单和 activeTab 就能获取当前选区，无需全域监听权限。',
            fix: '删掉 <all_urls> 与不必要的 tabs 权限，遵守最小权限原则。',
          },
        ],
        knowledgeIds: ['d2-k1', 'd2-k6', 'q-k-devtools'],
      },
      {
        stepNo: 2,
        title: '在 Service Worker 注册右键收藏菜单',
        duration: '20 分钟',
        goal: '在任意网页选中一段话 -> 右键 -> “收藏到灵感夹”，立刻写入本地存储。',
        exactActions: [
          '在 chrome.runtime.onInstalled 中创建 contextMenus.create（避免每次唤醒重复注册报错）。',
          '监听 chrome.contextMenus.onClicked，读取 info.selectionText、tab.title 和 tab.url。',
          '仅允许 http/https 协议 URL，过滤空文本后通过 crypto.randomUUID() 生成唯一 ID 写入 chrome.storage.local。',
        ],
        codeSnippet: {
          filename: 'src/background.ts',
          language: 'ts',
          explain: 'MV3 Service Worker 会休眠！所有状态必须立刻落盘到 chrome.storage，不能只存在全局变量数组里。',
          code: `import { CLIPS_STORAGE_KEY, type ClipItem } from './types';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'clip-selection',
    title: '收藏到灵感夹',
    contexts: ['selection'],
  });
  chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'clip-selection') return;
  const text = info.selectionText?.trim();
  const pageUrl = tab?.url ?? '';
  if (!text || !/^https?:\\/\\//.test(pageUrl)) return;

  const data = await chrome.storage.local.get(CLIPS_STORAGE_KEY);
  const existing = (data[CLIPS_STORAGE_KEY] as ClipItem[] | undefined) ?? [];
  const next: ClipItem[] = [
    {
      id: crypto.randomUUID(),
      text: text.slice(0, 4000),
      pageTitle: tab?.title?.trim() || pageUrl,
      pageUrl,
      tags: [],
      createdAt: new Date().toISOString(),
    },
    ...existing,
  ];
  await chrome.storage.local.set({ [CLIPS_STORAGE_KEY]: next });
});`,
        },
        aiPrompt: `请帮我在 background.ts 里增加一个快捷键命令（manifest commands），支持按 Alt+Shift+S 直接保存当前页选中文字。`,
        verifyCommandOrCheck: '在任意新闻页划选一段文字 -> 右键点“收藏到灵感夹” -> 在 Service Worker 控制台运行 await chrome.storage.local.get("saved_clips_v1")',
        expectedOutput: '打印出包含 text、pageTitle、pageUrl、createdAt 的最新收藏数组。',
        pitfalls: [
          {
            symptom: '过 5 分钟收藏记录全丢了',
            cause: '图省事把 clips 存进 const clips = [] 内存变量，MV3 Service Worker 空闲 30 秒就被回收。',
            fix: '每次读写都必须走 chrome.storage.local.get/set。',
          },
          {
            symptom: '扩展重载后报错 Cannot create item with duplicate id',
            cause: '把 contextMenus.create 写在了顶层而不是 onInstalled 回调里。',
            fix: '放在 chrome.runtime.onInstalled 内创建（见示例代码）。',
          },
        ],
        knowledgeIds: ['mig-k-browser-storage', 'mig-k-async'],
      },
      {
        stepNo: 3,
        title: '用安全 DOM 渲染 Side Panel 侧边栏',
        duration: '25 分钟',
        goal: '边浏览网页边在右侧打开收藏列表，实时搜索、删除，并且彻底杜绝网页 XSS 注入！',
        exactActions: [
          '监听 chrome.storage.onChanged，让新收藏的片段无需手动刷新就自动出现在侧边栏。',
          '渲染标题/正文时一律用 textContent 或框架自动转义，严禁拼字符串 innerHTML！',
          '绑定搜索输入框实时过滤 text、pageTitle 与 tags。',
        ],
        codeSnippet: {
          filename: 'src/sidepanel.ts',
          language: 'ts',
          explain: '网页摘录属于不可信输入，用 createElement + textContent 才能 100% 免疫 XSS 脚本注入。',
          code: `import { CLIPS_STORAGE_KEY, type ClipItem } from './types';

function renderClipCard(item: ClipItem, onDelete: (id: string) => void): HTMLElement {
  const card = document.createElement('article');
  card.className = 'clip-card';

  const body = document.createElement('p');
  body.textContent = item.text;

  const link = document.createElement('a');
  link.textContent = item.pageTitle;
  link.href = /^https?:\\/\\//.test(item.pageUrl) ? item.pageUrl : '#';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.textContent = '删除';
  delBtn.addEventListener('click', () => onDelete(item.id));

  card.append(body, link, delBtn);
  return card;
}

export async function loadClips(): Promise<ClipItem[]> {
  const res = await chrome.storage.local.get(CLIPS_STORAGE_KEY);
  return (res[CLIPS_STORAGE_KEY] as ClipItem[] | undefined) ?? [];
}`,
        },
        aiPrompt: `请帮我把 sidepanel.html 和 sidepanel.ts 补全：支持关键词搜索过滤、空状态提示、单条删除以及 chrome.storage.onChanged 自动同步刷新。禁止使用 innerHTML 拼接用户数据。`,
        verifyCommandOrCheck: '在网页选中一段包含 <script>alert(1)</script> 的测试文本收藏并打开侧边栏',
        expectedOutput: '侧边栏原样以纯文本显示标签字符，绝不执行脚本弹窗。',
        pitfalls: [
          {
            symptom: '收藏了带 HTML 的代码片段导致侧边栏布局炸裂或弹窗',
            cause: '用了 innerHTML = `<div>${item.text}</div>`。',
            fix: '改用 textContent 或 React JSX 自动转义，且 href 校验必须是 http/https。',
          },
        ],
        knowledgeIds: ['d6-k7', 'd5-k4', 'mig-k-browser-storage'],
      },
      {
        stepNo: 4,
        title: '实现一键导出 Markdown 笔记与 JSON 备份',
        duration: '15 分钟',
        goal: '让用户的数据随时可以带走导入 Obsidian / Notion，不被扩展本身锁死。',
        exactActions: [
          '编写纯函数 clipsToMarkdown(items) 拼装带来源链接与日期的笔记格式。',
          '使用 Blob + URL.createObjectURL 生成下载链接并触发保存（下载完记得 revokeObjectURL 释放内存）。',
          '顺手增加 JSON 导入导出按钮，方便换电脑迁移数据。',
        ],
        codeSnippet: {
          filename: 'src/export.ts',
          language: 'ts',
          explain: '纯前端零依赖导出 Markdown，用完释放 Blob URL 防止内存泄漏。',
          code: `import type { ClipItem } from './types';

export function clipsToMarkdown(items: ClipItem[]): string {
  return items
    .map((c) => [
      \`## \${c.pageTitle}\`,
      \`> 来源：\${c.pageUrl}\`,
      \`> 时间：\${c.createdAt.slice(0, 10)}\`,
      '',
      c.text,
    ].join('\\n'))
    .join('\\n\\n---\\n\\n');
}

export function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}`,
        },
        aiPrompt: `请给 src/export.ts 补充 JSON 导入校验函数（用简单运行时检查确认每条含 id/text/pageUrl），防止用户误选损坏文件覆盖原收藏。`,
        verifyCommandOrCheck: '点击侧边栏“导出 Markdown”并打开下载的 .md 文件',
        expectedOutput: '文件中按条目整齐包含标题、来源 URL、日期和原文正文。',
        pitfalls: [
          {
            symptom: '导出的文件在 Windows 记事本打开换行错乱',
            cause: 'UTF-8 没问题，建议优先用 VS Code / Typora / Obsidian 查看，或按需声明 charset=utf-8。',
            fix: 'mime 使用 "text/markdown;charset=utf-8"。',
          },
        ],
        knowledgeIds: ['q-k-markdown', 'q-k-exit-migration'],
      },
      {
        stepNo: 5,
        title: '（可选）通过安全后端代理接入 AI 摘要',
        duration: '20 分钟',
        goal: '学会为什么绝不能把 OpenAI/Gemini Key 写进浏览器扩展，而是走自己的代理接口。',
        exactActions: [
          '提醒：任何塞进扩展 JS 包的 API Key，别人右键解压 3 秒就能偷走刷爆你的账单！',
          '如需摘要按钮，让侧边栏 POST 选中文本到你自己的 HTTPS 后端（带登录态与限流）。',
          '处理好网络失败/超时提示，离线时扩展的核心收藏与导出功能依然 100% 可用。',
        ],
        codeSnippet: {
          filename: 'src/summarizeClient.ts',
          language: 'ts',
          explain: '扩展只持有公开的代理接口地址和用户自己的会话令牌，模型密钥永远留在服务端。',
          code: `export async function requestRemoteSummary(
  proxyUrl: string,
  text: string
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.slice(0, 3000) }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(\`摘要服务返回 HTTP \${res.status}\`);
    const data = (await res.json()) as { summary: string };
    return data.summary;
  } finally {
    clearTimeout(timer);
  }
}`,
        },
        aiPrompt: `请帮我写一段服务端 /v1/summarize 的最小 Express 接口骨架：校验登录态 + 限制文本长度 ≤ 3000 字 + 单用户每分钟限流 10 次 + 从 process.env 读取 LLM Key。`,
        verifyCommandOrCheck: 'grep -rn "sk-\\|AIza\\|API_KEY" dist/',
        expectedOutput: '命令行输出为空（零密钥打包进前端扩展包）。',
        pitfalls: [
          {
            symptom: '直接在侧边栏 JS 里 fetch 官方 LLM API 并填了自己的 Key',
            cause: '客户端代码完全透明，分发给任何人都会导致密钥瞬间泄露。',
            fix: '改为自建后端代理或让用户自带 Key 仅存在本地 local storage（BYOK 模式）。',
          },
        ],
        knowledgeIds: ['d8-k5', 'd6-k6', 'd1-k7'],
      },
      {
        stepNo: 6,
        title: '打包 ZIP、准备隐私声明与上架自检',
        duration: '15 分钟',
        goal: '产出一个干净可分发的 Chrome Web Store ZIP 包并过一遍上架红线。',
        exactActions: [
          '准备 16×16 / 48×48 / 128×128 三个尺寸的 PNG 图标并在 manifest.json 引用。',
          '只压缩 dist/ 目录内的运行产物生成 web-clipper-v1.0.0.zip（不要把 node_modules 打进去！）。',
          '编写一页清晰诚实的隐私说明：仅在本地存储用户主动划词收藏的内容，不上传浏览历史。',
        ],
        codeSnippet: {
          filename: 'pack-extension.sh',
          language: 'bash',
          explain: '严格只打包构建输出，确保压缩包小巧（几十 KB）且不包含源代码秘密。',
          code: `npm run build
cd dist && zip -r ../web-clipper-v1.0.0.zip . && cd ..
ls -lh web-clipper-v1.0.0.zip`,
        },
        aiPrompt: `请帮我根据 manifest.json 申请的 4 个权限，起草一段符合 Chrome Web Store 审核规范的“权限用途逐项说明”与“隐私政策摘要”。`,
        verifyCommandOrCheck: 'unzip -l web-clipper-v1.0.0.zip',
        expectedOutput: '压缩包根目录直接可见 manifest.json、background.js、sidepanel.html 和 icons/，体积 < 500KB。',
        pitfalls: [
          {
            symptom: '上传 ZIP 被提示缺少 manifest.json',
            cause: '压缩时选中了外层文件夹 dist 本身，多套了一层目录。',
            fix: '进入 dist 目录内全选文件再压缩（或用脚本中的方式）。',
          },
        ],
        knowledgeIds: ['d11-k6', 'd8-k4'],
      },
    ],
    finalChecklist: [
      'manifest_version 为 3 且仅申请必要最小权限',
      '所有收藏数据读写均走 chrome.storage.local（不依赖易失内存变量）',
      '侧边栏渲染全部转义防 XSS，仅允许打开 http/https 链接',
      'dist/ 产物扫描无任何 API Key 或硬编码令牌',
      '支持一键导出 Markdown/JSON 备份，用户可随时迁走数据',
    ],
    nextExtensions: [
      '增加标签分类与快捷键快速收藏（commands API）',
      '支持网页高亮批注并自动定位回原段落（Scroll to Text Fragment）',
      '同步接入你自己的后端 API 实现多设备云端收藏同步',
    ],
  },

  {
    id: 'multitenant-kanban-saas',
    no: '05',
    title: '多租户团队任务看板（经典 CRUD SaaS + RBAC 必练）',
    shortTitle: '多租户任务看板',
    category: 'CRUD 权限 SaaS',
    difficulty: '进阶',
    estimatedTime: '2 个周末',
    tagline: '练透所有 SaaS 的地基：密码哈希登录、HttpOnly Cookie 会话、workspace_id 隔离与越权实测。',
    whatYouBuild:
      '你将构建一个带真实登录注册、工作区（团队）切换、owner/member 角色权限、任务增删改查筛选分页与完整越权自动化测试的多租户任务看板，掌握后端安全最核心的“A 绝对读不到/改不了 B 的数据”。',
    honestScopeNote:
      '本教程聚焦认证、授权、CRUD 与多租户数据隔离的完整工程写法；生产环境上线前需补充邮件找回密码与 HTTPS 正式域名。',
    techStack: ['Node.js 20+', 'TypeScript', 'PostgreSQL', 'scrypt/Argon2', 'HttpOnly Session', 'React'],
    prerequisites: [
      '已完成入门项目或了解基础 REST API 与 SQL JOIN',
      '本机已安装 Node.js 20+ 与 Docker（运行 PostgreSQL）',
    ],
    accent: 'indigo',
    directoryTree: `team-kanban/
├── db/
│   └── 001_kanban.sql        # users、workspaces、memberships、sessions、tasks
├── src/
│   ├── server.ts
│   ├── auth/
│   │   ├── password.ts       # Node 内置 scrypt + 随机盐 + timingSafeEqual
│   │   └── session.ts        # 数据库会话 + HttpOnly Cookie（防 XSS 偷 Token）
│   ├── middleware/
│   │   └── requireMember.ts  # 校验登录 + 校验当前 workspace 成员角色
│   └── routes/
│       └── tasks.ts          # CRUD + 状态流转 + 游标/分页筛选
└── tests/
    └── idor.test.ts          # 越权攻击实测：A 改 ID 读/删 B 任务必须 404`,
    envExample: `PORT=3003
DATABASE_URL=postgres://postgres:local_dev_pw@localhost:5432/team_kanban
COOKIE_SECURE=false # 本地 http 开发设为 false，生产 HTTPS 必须设为 true
SESSION_TTL_HOURS=168`,
    coreSchemaOrConfig: {
      filename: 'db/001_kanban.sql',
      language: 'sql',
      note: '经典的 RBAC 四表结构：users 和 workspaces 通过 memberships 多对多绑定角色；tasks 强制归属 workspace_id。',
      code: `CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE workspaces (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE memberships (
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  role         TEXT NOT NULL CHECK (role IN ('owner', 'member')),
  PRIMARY KEY (user_id, workspace_id)
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE tasks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('todo', 'doing', 'done')) DEFAULT 'todo',
  assignee_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tasks_ws_status ON tasks (workspace_id, status, created_at DESC);`,
    },
    steps: [
      {
        stepNo: 1,
        title: '建好 RBAC 五表与本地数据库',
        duration: '15 分钟',
        goal: '从第一天就把用户、团队、成员角色和任务分离建模，避免后期加“团队版”推翻重构。',
        exactActions: [
          '启动 PostgreSQL 16 容器并导入上方 db/001_kanban.sql。',
          '为 email 建立唯一索引（已包含），注册时统一转小写 trim。',
          '检查 sessions 表只存 token_hash（SHA-256），不存明文会话令牌。',
        ],
        codeSnippet: {
          filename: 'src/auth/password.ts',
          language: 'ts',
          explain: '直接用 Node.js 内置 crypto.scrypt，零额外原生依赖也能做到抗暴力破解加盐哈希。',
          code: `import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);

export async function hashPassword(plain: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = (await scrypt(plain, salt, 64)) as Buffer;
  return \`\${salt}:\${key.toString('hex')}\`;
}

export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  const [salt, hex] = stored.split(':');
  if (!salt || !hex) return false;
  const key = (await scrypt(plain, salt, 64)) as Buffer;
  const target = Buffer.from(hex, 'hex');
  return key.length === target.length && crypto.timingSafeEqual(key, target);
}`,
        },
        aiPrompt: `请为 hashPassword / verifyPassword 编写单元测试，断言：相同密码两次哈希结果不同（随机盐生效）、正确密码返回 true、错误密码及篡改字符串返回 false。`,
        verifyCommandOrCheck: 'npx tsx --test tests/password.test.ts',
        expectedOutput: '密码哈希测试全部通过，且数据库内绝无明文密码字段。',
        pitfalls: [
          {
            symptom: '直接用 MD5 或 SHA-256 存用户密码',
            cause: '彩虹表与 GPU 每秒可撞库百亿次，拖库即全员密码泄露。',
            fix: '必须使用慢哈希算法（scrypt / Argon2 / bcrypt）并带独立随机盐。',
          },
        ],
        knowledgeIds: ['d6-k2', 'd6-k3', 'd6-k7'],
      },
      {
        stepNo: 2,
        title: '实现 HttpOnly Session 登录与退出',
        duration: '25 分钟',
        goal: '用最稳妥的数据库会话 Cookie 管登录态，JS 读不到 Cookie（防 XSS 窃取），退出能立刻失效。',
        exactActions: [
          '登录成功时生成 32 字节随机 token，把 SHA-256(token) 存进 sessions 表，把明文 token 写入 Cookie。',
          'Cookie 必须设置 httpOnly: true、sameSite: "lax"、生产环境 secure: true。',
          '退出接口删除数据库 sessions 行并清除 Cookie，彻底杜绝“退出了旧 Token 还能用”。',
        ],
        codeSnippet: {
          filename: 'src/auth/session.ts',
          language: 'ts',
          explain: '服务端存哈希、浏览器持 HttpOnly Cookie，既防拖库又防脚本窃取。',
          code: `import crypto from 'node:crypto';
import type { Response } from 'express';
import { pool } from '../db';

export const SESSION_COOKIE = 'kanban_sid';

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string, res: Response): Promise<void> {
  const token = crypto.randomBytes(32).toString('base64url');
  const ttlHours = Number(process.env.SESSION_TTL_HOURS ?? 168);
  const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000);
  await pool.query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
    [hashToken(token), userId, expiresAt]
  );
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    expires: expiresAt,
    path: '/',
  });
}`,
        },
        aiPrompt: `请补全 POST /api/auth/register（创建用户+默认个人工作区+owner成员关系在同一事务）、POST /api/auth/login（对不存在邮箱和错误密码返回完全相同的报错文案防枚举）和 POST /api/auth/logout。`,
        verifyCommandOrCheck: 'curl -i -c cookies.txt -X POST http://localhost:3003/api/auth/login -H "Content-Type: application/json" -d \'{"email":"a@example.com","password":"wrong"}\'',
        expectedOutput: '错误密码返回 HTTP 401 且文案模糊为“邮箱或密码错误”；正确密码 Set-Cookie 中包含 HttpOnly。',
        pitfalls: [
          {
            symptom: '登录成功前端把 token 放进 localStorage，被某个依赖脚本偷走',
            cause: 'localStorage 对页面上任意 JS 完全可见。',
            fix: 'Web 端优先使用 HttpOnly + SameSite Cookie 托管会话。',
          },
        ],
        knowledgeIds: ['d6-k3', 'mig-k-browser-storage', 'mig-k-http-codes'],
      },
      {
        stepNo: 3,
        title: '编写 requireWorkspaceMember 鉴权中间件',
        duration: '20 分钟',
        goal: '把“你是谁（AuthN）”和“你能不能动这个团队（AuthZ）”严格分开，每次请求都查成员表。',
        exactActions: [
          '从 Cookie 取出 token 查未过期 sessions 得到 userId（未登录返回 401）。',
          '再查 memberships WHERE user_id = $1 AND workspace_id = $2 确认成员身份与 role（非成员返回 403/404）。',
          '对删除工作区/邀请成员等敏感操作额外检查 role === "owner"。',
        ],
        codeSnippet: {
          filename: 'src/middleware/requireMember.ts',
          language: 'ts',
          explain: '集中守门，防止某个路由开发者忘记写权限校验造成“裸奔接口”。',
          code: `import type { RequestHandler } from 'express';
import { pool } from '../db';
import { hashToken, SESSION_COOKIE } from '../auth/session';

export const requireMember: RequestHandler = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE];
    if (!rawToken) return res.status(401).json({ error: '请先登录' });

    const { rows: [sess] } = await pool.query(
      'SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > now()',
      [hashToken(rawToken)]
    );
    if (!sess) return res.status(401).json({ error: '登录已过期' });

    const workspaceId = req.params.workspaceId;
    const { rows: [member] } = await pool.query(
      'SELECT role FROM memberships WHERE user_id = $1 AND workspace_id = $2',
      [sess.user_id, workspaceId]
    );
    if (!member) return res.status(403).json({ error: '无权访问该工作区' });

    req.auth = { userId: sess.user_id, workspaceId, role: member.role };
    next();
  } catch (err) {
    next(err);
  }
};`,
        },
        aiPrompt: `请再帮我写一个 requireOwner 中间件，并给 Express Request 补上全局 TypeScript 类型声明 req.auth。`,
        verifyCommandOrCheck: '不带 Cookie 请求 GET /api/workspaces/<wsId>/tasks',
        expectedOutput: '稳定返回 HTTP 401 { "error": "请先登录" }。',
        pitfalls: [
          {
            symptom: '只验证了登录（401），忘了验证用户是不是这个 workspace 的成员',
            cause: '把“已登录”等同于“有权限”，导致任何注册用户改 URL 里的 workspaceId 就能看别人数据。',
            fix: '必须查 memberships 表确认归属关系并验证角色。',
          },
        ],
        knowledgeIds: ['mig-k-tenant-isolation', 'd6-k3', 'd6-k7'],
      },
      {
        stepNo: 4,
        title: '实现任务 CRUD + 筛选 + 分页接口',
        duration: '25 分钟',
        goal: '每条 UPDATE/DELETE SQL 都带 AND workspace_id = $2，同时防止一次拉 10 万条拖垮数据库。',
        exactActions: [
          '挂载 GET/POST/PATCH/DELETE /api/workspaces/:workspaceId/tasks。',
          'GET 支持 ?status=doing&limit=20&offset=0，限制最大 limit <= 50。',
          'PATCH 用 Zod 严格限制允许修改的字段白名单（title/status/assigneeId），绝不把 req.body 整包透传 SQL（防 Mass Assignment）！',
        ],
        codeSnippet: {
          filename: 'src/routes/tasks.ts',
          language: 'ts',
          explain: '即使攻击者猜到别队任务的 UUID，WHERE id = $1 AND workspace_id = $2 也会返回 0 行（404）。',
          code: `import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireMember } from '../middleware/requireMember';

export const tasksRouter = Router({ mergeParams: true });
tasksRouter.use(requireMember);

const PatchTaskSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  status: z.enum(['todo', 'doing', 'done']).optional(),
});

tasksRouter.patch('/:taskId', async (req, res, next) => {
  try {
    const parsed = PatchTaskSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: '参数无效' });
    const { title, status } = parsed.data;
    const { rows: [updated] } = await pool.query(
      \`UPDATE tasks
       SET title = COALESCE($3, title), status = COALESCE($4, status)
       WHERE id = $1 AND workspace_id = $2
       RETURNING id, title, status\`,
      [req.params.taskId, req.auth.workspaceId, title ?? null, status ?? null]
    );
    if (!updated) return res.status(404).json({ error: '任务不存在' });
    res.json({ task: updated });
  } catch (err) {
    next(err);
  }
});`,
        },
        aiPrompt: `请补齐 tasks.ts 的 GET（带 status 筛选与 limit/offset 分页）、POST 和 DELETE 路由，确保所有 SQL 均为参数化查询且必带 workspace_id 条件。`,
        verifyCommandOrCheck: '用 curl 传入 status="hacked" 或 limit=9999 测试参数拦截',
        expectedOutput: 'Zod 拒绝非法状态返回 400；分页 limit 被强制封顶在 50。',
        pitfalls: [
          {
            symptom: '为了省事直接字符串拼接 SQL ORDER BY 或搜索关键词',
            cause: '给 SQL 注入敞开大门。',
            fix: '筛选值用 $1/$2 参数化占位符，排序字段用固定白名单映射。',
          },
        ],
        knowledgeIds: ['d6-k1', 'd6-k7', 'mig-k-schema-errors'],
      },
      {
        stepNo: 5,
        title: '写死自动化越权测试（IDOR 防线）',
        duration: '20 分钟',
        goal: '用真实 HTTP 请求模拟攻击者 A 试图偷看、篡改、删除团队 B 的任务，CI 里永远守住底线。',
        exactActions: [
          '编写 tests/idor.test.ts，创建两个独立账号 A/B 与各自工作区 wsA/wsB。',
          'B 在 wsB 创建一条机密任务 taskB。',
          '用 A 的 Cookie 发起 3 次攻击：读 wsB 任务列表、改 taskB 标题、删 taskB。',
          '断言全部返回 403 或 404，且最后用 B 再查时 taskB 内容分毫无损。',
        ],
        codeSnippet: {
          filename: 'tests/idor.test.ts',
          language: 'ts',
          explain: '安全性不能靠“我记得加了判断”，要靠自动化测试每次发版替你试一遍越权。',
          code: `import assert from 'node:assert/strict';
import test from 'node:test';

test('用户 A 无法访问或篡改用户 B 工作区的任务', async () => {
  const base = 'http://localhost:3003';
  // 假设已通过 helper 登录并拿到各自 cookie 与 ID
  const { cookieA, wsB, taskBId } = await setupTwoTenants(base);

  const listRes = await fetch(\`\${base}/api/workspaces/\${wsB}/tasks\`, {
    headers: { Cookie: cookieA },
  });
  assert.equal(listRes.status, 403);

  const patchRes = await fetch(\`\${base}/api/workspaces/\${wsB}/tasks/\${taskBId}\`, {
    method: 'PATCH',
    headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '被越权篡改' }),
  });
  assert.equal(patchRes.status, 403);
});`,
        },
        aiPrompt: `请帮我补全 setupTwoTenants helper，注册两个随机测试邮箱，用 node:test 在真实本地服务上跑通跨工作区越权读写删全部被拦截的断言。`,
        verifyCommandOrCheck: 'npx tsx --test tests/idor.test.ts',
        expectedOutput: '跨租户读、改、删测试全部返回 403/404 并通过断言。',
        pitfalls: [
          {
            symptom: '只测了“正常登录能不能创建任务”，从未测过“换个别人的 ID 会怎样”',
            cause: '只跑 Happy Path 测试掩盖了最常见的 IDOR 越权漏洞。',
            fix: '每个带 :id 的多租户接口都必须有一条对应的跨租户负向测试。',
          },
        ],
        knowledgeIds: ['d8-k1', 'mig-k-tenant-isolation', 'd6-k7'],
      },
      {
        stepNo: 6,
        title: '打造三列任务看板前端与乐观更新回滚',
        duration: '25 分钟',
        goal: '实现 Todo / Doing / Done 三列看板；点“下一步”立刻丝滑移动，接口失败自动回滚并提示原因。',
        exactActions: [
          '在 React 中按 status 分组渲染三列（手机端可横向滚动或用 Tab 切换列）。',
          '状态变更时先保存快照 prevTasks，立即更新 UI，若 PATCH 失败则恢复 prevTasks 并展示错误条。',
          '添加“仅看我的/搜索”筛选器与创建任务表单。',
        ],
        codeSnippet: {
          filename: 'web/src/useMoveTask.ts',
          language: 'ts',
          explain: '乐观更新让弱网体验很跟手，但必须写好失败回滚避免“刷新后任务又跳回去”。',
          code: `async function moveTask(
  wsId: string,
  taskId: string,
  nextStatus: 'todo' | 'doing' | 'done',
  tasks: Task[],
  setTasks: (t: Task[]) => void,
  onError: (msg: string) => void
) {
  const prev = tasks;
  setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)));
  try {
    const res = await fetch(\`/api/workspaces/\${wsId}/tasks/\${taskId}\`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) throw new Error('保存失败');
  } catch {
    setTasks(prev);
    onError('网络异常，任务状态已自动回滚');
  }
}`,
        },
        aiPrompt: `请帮我写一个响应式三列任务看板组件 KanbanBoard.tsx，支持：桌面 3 列并排、手机端 Tab 切换避免挤扁、状态按钮流转（无需重型拖拽库即可顺手操作）、以及空列友好引导。`,
        verifyCommandOrCheck: '打开 DevTools 将网络设为 Offline，点击任务流转按钮',
        expectedOutput: '卡片先瞬间移动，请求失败后 1 秒内自动弹回原列并提示“网络异常，已自动回滚”。',
        pitfalls: [
          {
            symptom: '只依赖 HTML5 拖拽 API，在手机触屏上完全拖不动',
            cause: '桌面拖拽事件对触控体验不友好且无障碍性差。',
            fix: '始终提供显式的状态切换按钮/下拉作为主操作，拖拽作为锦上添花。',
          },
        ],
        knowledgeIds: ['d5-k2', 'd5-k4', 'd5-k5', 'mig-k-react-hooks'],
      },
      {
        stepNo: 7,
        title: '加上结构化日志、限流与自动备份计划',
        duration: '20 分钟',
        goal: '上线前补齐防暴力撞库、可追溯日志和数据库恢复演练。',
        exactActions: [
          '给 /api/auth/login 加上按 IP + email 的限流（如 15 分钟内最多 10 次）。',
          '为每个请求生成 X-Request-Id，打印 JSON 结构化日志（严禁打印 password/cookie！）。',
          '配置每日 pg_dump 定时任务并做一次真实恢复到新库测试。',
        ],
        codeSnippet: {
          filename: 'src/middleware/requestLog.ts',
          language: 'ts',
          explain: '结构化 JSON 日志带 requestId，出线上 Bug 30 秒就能顺藤摸瓜定位请求链。',
          code: `import crypto from 'node:crypto';
import type { RequestHandler } from 'express';

export const requestLog: RequestHandler = (req, res, next) => {
  const reqId = crypto.randomUUID().slice(0, 8);
  const start = Date.now();
  res.setHeader('x-request-id', reqId);
  res.on('finish', () => {
    console.log(JSON.stringify({
      ts: new Date().toISOString(),
      reqId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      ms: Date.now() - start,
    }));
  });
  next();
};`,
        },
        aiPrompt: `请帮我写一段安全的登录限流与告警规则，并检查日志字段中确保不会误输出 req.body.password、req.headers.cookie 或 authorization。`,
        verifyCommandOrCheck: '启动服务后连续调用 1 次 API，查看终端 JSON 日志并确认响应头含 x-request-id',
        expectedOutput: '输出干净的单行 JSON 日志（含 reqId/status/ms），不含敏感密码或 Cookie 值。',
        pitfalls: [
          {
            symptom: '排查问题方便直接在中间件里 console.log(req.body)',
            cause: '直接把用户明文密码、Token 永久落盘进日志系统。',
            fix: '只打印白名单元数据（method/path/status/ms/userId），严禁 dump 完整 req.body 与 headers。',
          },
        ],
        knowledgeIds: ['d8-k7', 'mig-k-structured-logs', 'd6-k6', 'd8-k6'],
      },
    ],
    finalChecklist: [
      '密码使用 scrypt/Argon2 加随机盐存储，无明文或弱哈希',
      '会话采用数据库哈希 + HttpOnly/SameSite Cookie，退出即时吊销',
      '所有工作区与任务 API 经过登录校验 + 成员角色校验',
      'tests/idor.test.ts 越权负向测试全部通过',
      '日志中不打印密码、Cookie 或密钥，已配登录限流',
    ],
    nextExtensions: [
      '增加一次性有效期邀请链接（Invitations 表）支持多人加入同一团队',
      '引入 PostgreSQL RLS 行级安全作为第二道纵深防御',
      '增加任务操作审计日志（谁在什么时候改了状态）',
    ],
  },

  {
    id: 'ai-agent-research-workflow',
    no: '06',
    title: '竞品调研与周报 AI Agent（受控工具调用 + HITL）',
    shortTitle: '竞品调研 Agent',
    category: 'AI Agent 工作流',
    difficulty: '进阶',
    estimatedTime: '2 个周末',
    tagline: '不是“无限循环自主乱跑”的玩具，而是带权限分级、步数熔断、轨迹回放和人工批准闸口的可控 Agent。',
    whatYouBuild:
      '你将实现一个受控的竞品周报工作流引擎：只读工具（抓取白名单页面、查本地历史快照）可自动调用；有副作用工具（发送飞书/邮件周报）必须挂起等待人工点击“批准”才执行，同时每一步都有可回放 JSON Trajectory 日志。',
    honestScopeNote:
      '本教程默认提供确定性 Mock 工具执行器与安全白名单策略，本地无外部 API 也能完整跑通状态机、熔断与 HITL 审批闭环。',
    techStack: ['Node.js 20+', 'TypeScript', 'Zod Tool Schema', 'State Machine', 'HITL Gate', 'Trajectory Log'],
    prerequisites: [
      '熟悉 async/await、JSON Schema 与基本的 API 报错处理',
      '了解大模型 Function / Tool Calling 的基本概念',
    ],
    accent: 'violet',
    directoryTree: `research-agent/
├── .env.example
├── data/
│   ├── trajectories/         # 每次运行的完整回放日志 JSONL
│   └── pending_approvals/    # 挂起等待人工批准的写操作快照
└── src/
    ├── tools/
    │   └── registry.ts       # 工具分级：readonly / write / dangerous + Zod 参数校验
    ├── engine/
    │   ├── runner.ts         # 有界循环（maxSteps=6 + maxTokens 熔断 + 轨迹记录）
    │   └── hitlGate.ts       # 危险动作暂停生成 approvalId，等人工 approve/reject
    ├── cli.ts                # 命令行运行与审批演练入口
    └── tests/
        └── agentGuard.test.ts`,
    envExample: `LLM_API_KEY=your_llm_api_key_placeholder
AGENT_MAX_STEPS=6
AGENT_MAX_TOKEN_BUDGET=25000
ALLOWED_DOMAINS=example.com,docs.example.com`,
    coreSchemaOrConfig: {
      filename: 'src/tools/registry.ts',
      language: 'ts',
      note: 'Agent 安全核心：把工具按风险分三档（readonly / write / dangerous），并给每个工具强制绑定 Zod 入参校验。',
      code: `import { z } from 'zod';

export type ToolRisk = 'readonly' | 'write' | 'dangerous';

export interface ToolDef<T extends z.ZodTypeAny = z.ZodTypeAny> {
  name: string;
  description: string;
  risk: ToolRisk;
  inputSchema: T;
  execute: (input: z.infer<T>) => Promise<string>;
}

export const TOOL_REGISTRY: Record<string, ToolDef> = {
  read_local_notes: {
    name: 'read_local_notes',
    description: '读取指定竞品的历史对比摘要（只读）',
    risk: 'readonly',
    inputSchema: z.object({ competitor: z.string().min(1).max(50) }),
    execute: async ({ competitor }) => \`[历史快照] \${competitor} 上月定价 ¥99/月，主打轻量报表。\`,
  },
  send_weekly_email: {
    name: 'send_weekly_email',
    description: '向团队邮箱发送周报（不可撤回，必须人工审批）',
    risk: 'dangerous',
    inputSchema: z.object({
      recipients: z.array(z.string().email()).min(1).max(20),
      subject: z.string().min(2).max(100),
      markdownBody: z.string().min(10).max(5000),
    }),
    execute: async ({ recipients, subject }) => \`[演练已批准发送] -> \${recipients.join(', ')}｜主题：\${subject}\`,
  },
};`,
    },
    steps: [
      {
        stepNo: 1,
        title: '设计工具权限分级与 Zod 防幻觉校验',
        duration: '20 分钟',
        goal: '禁止模型自由拼接 shell 或发任意 HTTP；只允许白名单工具且参数严格过 Zod。',
        exactActions: [
          '新建 src/tools/registry.ts，定义 readonly / write / dangerous 三档风险级别。',
          '为每个工具编写严格的 Zod inputSchema（例如限制邮件收件人数量与长度）。',
          '所有外部网页读取工具加域名白名单校验（防止 SSRF 访问内网 http://169.254.169.254）。',
        ],
        codeSnippet: {
          filename: 'src/tools/urlGuard.ts',
          language: 'ts',
          explain: '防 SSRF 红线：永远不允许 Agent 拿着模型生成的 URL 去请求内网 IP 或云元数据地址。',
          code: `export function assertAllowedUrl(rawUrl: string): URL {
  const allowed = (process.env.ALLOWED_DOMAINS ?? 'example.com')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('仅允许访问 HTTPS 链接');
  }
  const host = parsed.hostname.toLowerCase();
  if (!allowed.some((d) => host === d || host.endsWith(\`.\${d}\`))) {
    throw new Error(\`域名 \${host} 不在白名单内，已拦截\`);
  }
  return parsed;
}`,
        },
        aiPrompt: `请为 assertAllowedUrl 编写测试，验证：http://localhost:3000、http://169.254.169.254/latest/meta-data、https://evil.com 均被抛错拦截，仅白名单 HTTPS 域名放行。`,
        verifyCommandOrCheck: 'npx tsx --test src/tests/urlGuard.test.ts',
        expectedOutput: '全部内网与非白名单 URL 测试均抛出明确中文拦截错误。',
        pitfalls: [
          {
            symptom: '直接给 Agent 注册一个 fetch(url) 或 runBash(cmd) 万能工具',
            cause: '一旦被网页里的提示词注入骗到，就能拖库、扫内网或删文件。',
            fix: '拆分窄权限专用工具 + 白名单域名 + 强 Schema 校验。',
          },
        ],
        knowledgeIds: ['d7-k5', 'mig-k-agent-permissions', 'd7-k8'],
      },
      {
        stepNo: 2,
        title: '实现有界循环引擎与步数/Token 双熔断',
        duration: '25 分钟',
        goal: '从架构上消灭“while(true) 死循环一夜烧光 500 美元”。',
        exactActions: [
          '新建 src/engine/runner.ts，强制传入 maxSteps（默认 6）和 maxTokens（默认 25000）。',
          '每次循环累加消耗，若超过上限立即停止并把 status 标为 stopped_budget_exceeded。',
          '若同一工具+相同参数连续调用 2 次（死循环信号），强制中止并提示人类介入。',
        ],
        codeSnippet: {
          filename: 'src/engine/runner.ts',
          language: 'ts',
          explain: '每一步都记入 trajectory 数组，出问题能像飞机黑匣子一样完整回放每轮决策。',
          code: `export interface TrajectoryEvent {
  step: number;
  kind: 'plan' | 'tool_call' | 'tool_result' | 'paused_hitl' | 'stopped' | 'done';
  summary: string;
  tokensUsed?: number;
  ts: string;
}

export interface AgentRunResult {
  status: 'done' | 'awaiting_approval' | 'stopped_max_steps' | 'stopped_loop';
  trajectory: TrajectoryEvent[];
  pendingAction?: { toolName: string; args: unknown };
}

export function detectRepeatCall(history: string[], nextSignature: string): boolean {
  return history.filter((sig) => sig === nextSignature).length >= 2;
}`,
        },
        aiPrompt: `请补全 runAgent 异步循环，接收一个可注入的 planner 函数（方便本地单测时 Mock 返回计划动作），实现 maxSteps、maxTokens、重复调用检测以及遇到 dangerous 工具时立即暂停返回 awaiting_approval。`,
        verifyCommandOrCheck: 'npx tsx --test src/tests/agentGuard.test.ts',
        expectedOutput: '模拟卡死 Planner 时会在第 6 步或第 2 次重复调用时精准熔断，不会死循环。',
        pitfalls: [
          {
            symptom: '工具报错后直接把异常抛出让整个程序崩溃，或者把报错塞回去让模型无限重试',
            cause: '缺乏有界重试与结构化错误反馈。',
            fix: '限制单步最大步数和总 Token 预算，且同一参数重复失败 2 次直接停止交给人。',
          },
        ],
        knowledgeIds: ['d7-k5', 'mig-k-tpm-limit', 'mig-k-context-window-mgmt'],
      },
      {
        stepNo: 3,
        title: '加上 HITL 人工审批挂起闸口',
        duration: '25 分钟',
        goal: '在“发邮件/改数据库/发群消息”前自动刹车，展示完整待发送内容，人点“批准”才真正执行。',
        exactActions: [
          '当 runner 命中 risk === "dangerous" 工具时，生成 approvalId 并把 toolName + validatedArgs + trajectory 保存为 JSON 文件。',
          '提供 approveAction(approvalId) 与 rejectAction(approvalId, reason) 两个独立函数。',
          '严禁把批准权交给另一个 LLM 自己审批自己！',
        ],
        codeSnippet: {
          filename: 'src/engine/hitlGate.ts',
          language: 'ts',
          explain: '人类审批看的是即将执行的“真实结构化参数”（收件人+正文），而不是模型口头保证的摘要。',
          code: `import crypto from 'node:crypto';
import { TOOL_REGISTRY } from '../tools/registry';

interface PendingApproval {
  id: string;
  toolName: string;
  args: unknown;
  status: 'pending' | 'approved' | 'rejected';
}

const pendingMap = new Map<string, PendingApproval>();

export function pauseForApproval(toolName: string, args: unknown): PendingApproval {
  const item: PendingApproval = { id: crypto.randomUUID(), toolName, args, status: 'pending' };
  pendingMap.set(item.id, item);
  return item;
}

export async function approveAndExecute(id: string): Promise<string> {
  const item = pendingMap.get(id);
  if (!item || item.status !== 'pending') {
    throw new Error('审批单不存在或已处理（禁止重复执行）');
  }
  const tool = TOOL_REGISTRY[item.toolName];
  const parsed = tool.inputSchema.parse(item.args);
  item.status = 'approved';
  return tool.execute(parsed);
}`,
        },
        aiPrompt: `请帮我把 hitlGate.ts 改成写入本地 data/pending_approvals/<id>.json 持久化，这样服务重启后待审批的周报草稿不会丢失，且批准一次后状态变为 approved 防止重复发送两封邮件。`,
        verifyCommandOrCheck: '触发一次发周报任务后，连续调用 approveAndExecute(id) 两次',
        expectedOutput: '第 1 次执行成功并返回 [演练已批准发送]；第 2 次拦截报错“已处理（禁止重复执行）”。',
        pitfalls: [
          {
            symptom: '页面重启或进程重跑后，已挂起的审批单变成 404',
            cause: '只存进了内存 Map。',
            fix: '持久化到 JSON 文件或 PostgreSQL approvals 表，并用状态机锁死“只能执行一次”。',
          },
        ],
        knowledgeIds: ['mig-k-tool-calling-hitl', 'mig-k-agent-permissions', 'd6-k5'],
      },
      {
        stepNo: 4,
        title: '封装结构化周报输出与事实核查',
        duration: '20 分钟',
        goal: '禁止模型自由发挥小作文，强制输出带“依据来源 + 不确定标注”的结构化 JSON 周报。',
        exactActions: [
          '用 Zod 定义 WeeklyReportSchema：competitor、changes[]、sourceRefs[]、confidence。',
          '渲染为 Markdown 时如果某条变化缺少 sourceRef，自动标上 [待人工复核]。',
        ],
        codeSnippet: {
          filename: 'src/reportSchema.ts',
          language: 'ts',
          explain: '用结构化 Schema 逼出“证据链”，让老板和自己能快速辨别哪句有依据、哪句是推测。',
          code: `import { z } from 'zod';

export const WeeklyReportSchema = z.object({
  period: z.string(),
  highlights: z.array(z.object({
    competitor: z.string(),
    change: z.string(),
    sourceRef: z.string().min(1),
    impact: z.enum(['高', '中', '低']),
  })).min(1).max(10),
  risksOrUnknowns: z.array(z.string()).default([]),
});`,
        },
        aiPrompt: `请写一个 renderWeeklyReportMarkdown 函数，把符合 WeeklyReportSchema 的对象格式化为简洁中文周报，并突出显示“高影响变化”与“待确认信息”。`,
        verifyCommandOrCheck: '传入一条缺少 sourceRef 的样本测试 Schema',
        expectedOutput: 'Zod 立即拒绝并指出 highlights.0.sourceRef 不能为空。',
        pitfalls: [
          {
            symptom: '周报里冒出一句“某竞品上周融资 2000 万”，其实原文根本没提',
            cause: '未要求每条结论绑定 sourceRef 原文摘录。',
            fix: '无来源字段的变化不允许直接进入高置信发送列表。',
          },
        ],
        knowledgeIds: ['d7-k3', 'd1-k3', 'd7-k7'],
      },
      {
        stepNo: 5,
        title: '落盘 Trajectory 黑匣子日志与回放脚本',
        duration: '20 分钟',
        goal: '每次 Agent 跑偏或花多钱，打开日志文件 10 秒看清它在哪一步做错了决定。',
        exactActions: [
          '运行结束/挂起时把完整 trajectory 数组写入 data/trajectories/<runId>.json。',
          '写一个打印脚本按时间轴展示：步数 -> 计划 -> 调用的工具 -> 耗时/Token -> 最终状态。',
          '写入前脱敏邮箱/令牌字段。',
        ],
        codeSnippet: {
          filename: 'src/engine/saveTrajectory.ts',
          language: 'ts',
          explain: '保留每次运行的完整输入/决策/工具返回值，是调试和优化 Agent 提示词的核心资产。',
          code: `import fs from 'node:fs/promises';
import path from 'node:path';
import type { AgentRunResult } from './runner';

export async function saveTrajectory(runId: string, result: AgentRunResult): Promise<string> {
  const dir = path.resolve('data/trajectories');
  await fs.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, \`\${runId}.json\`);
  await fs.writeFile(filePath, JSON.stringify({ runId, ...result }, null, 2), 'utf8');
  return filePath;
}`,
        },
        aiPrompt: `请写一个命令行工具 scripts/replay.ts，读取 data/trajectories/ 最新一份 JSON，用清晰缩进表格打印每一步决策与总 Token 消耗。`,
        verifyCommandOrCheck: '运行一次演练任务后执行 ls data/trajectories/ && npx tsx scripts/replay.ts',
        expectedOutput: '清晰打印 Step 1..N 的 plan、tool_call、paused_hitl 状态时间轴。',
        pitfalls: [
          {
            symptom: 'Agent 突然输出很差，但你根本不知道刚才它调了什么工具、拿回了什么内容',
            cause: '只打印了最终周报字符串，丢弃了中间执行过程。',
            fix: '强制记录每轮 trajectory JSON（脱敏后保存）。',
          },
        ],
        knowledgeIds: ['d8-k7', 'mig-k-structured-logs', 'd7-k7'],
      },
      {
        stepNo: 6,
        title: '用 Mock Planner 完成离线确定性测试',
        duration: '15 分钟',
        goal: '不用每次跑测试都花真实 Token 钱，也不会因为大模型今天抽风导致测试时过时挂。',
        exactActions: [
          '把模型调用封装为 Planner 接口，单测时注入返回固定动作序列的 MockPlanner。',
          '至少覆盖 4 个场景：正常生成挂起审批、超步数熔断、重复调用熔断、工具入参 Zod 拒绝。',
        ],
        codeSnippet: {
          filename: 'src/tests/agentMock.test.ts',
          language: 'ts',
          explain: 'Mock 掉不确定的外部 LLM，才能高频低成本回归 Agent 的状态机与安全门禁。',
          code: `import assert from 'node:assert/strict';
import test from 'node:test';
import { detectRepeatCall } from '../engine/runner';

test('相同工具签名连续出现 2 次即触发死循环保护', () => {
  const history = ['read_local_notes:{"competitor":"Acme"}', 'read_local_notes:{"competitor":"Acme"}'];
  assert.equal(detectRepeatCall(history, 'read_local_notes:{"competitor":"Acme"}'), true);
  assert.equal(detectRepeatCall(history, 'read_local_notes:{"competitor":"Beta"}'), false);
});`,
        },
        aiPrompt: `请帮我补齐另外 3 个 MockPlanner 测试用例：正常 2 步后命中 dangerous 工具进入 awaiting_approval、非法邮箱参数被 Zod 拦截、连续 7 步触发 stopped_max_steps。`,
        verifyCommandOrCheck: 'npx tsx --test src/tests/*.test.ts',
        expectedOutput: '所有状态机与护栏测试 0 Token 消耗、1 秒内全绿通过。',
        pitfalls: [
          {
            symptom: 'CI 里每次提交代码都真调大模型，既慢又烧钱还不稳定',
            cause: '未将 Planner 决策层与 Runner 执行层解耦。',
            fix: '依赖注入 Planner，日常 CI 跑 Mock，发版前单独跑少量真实评测。',
          },
        ],
        knowledgeIds: ['mig-k-mock-llm', 'd8-k1', 'd8-k2'],
      },
      {
        stepNo: 7,
        title: '配置定时调度、失败告警与技能沉淀',
        duration: '20 分钟',
        goal: '把已验证的工作流变成每周一早自动产出草稿、等你喝咖啡时一键审阅发出的可靠助手。',
        exactActions: [
          '使用 GitHub Actions cron 或服务器 crontab 每周一 09:00 触发只读采集 + 生成待审批草稿（注意不要跳过审批自动群发！）。',
          '若脚本非 0 退出，发一条告警消息到你的个人通知 Webhook。',
          '把验证稳定的提示词规则沉淀为仓库里的 SKILL.md，方便复用。',
        ],
        codeSnippet: {
          filename: '.github/workflows/weekly-brief.yml',
          language: 'yaml',
          explain: '定时任务只做到“生成草稿 + 通知你审批”，保留人工终审作为安全底线。',
          code: `name: Weekly Competitor Draft
on:
  schedule:
    - cron: '0 1 * * 1' # 每周一 UTC 01:00（北京时间 09:00）
  workflow_dispatch:
jobs:
  draft:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx tsx src/cli.ts --mode=draft-only
        env:
          LLM_API_KEY: \${{ secrets.LLM_API_KEY }}`,
        },
        aiPrompt: `请帮我写一份 SKILL.md（遵循简明可执行原则），沉淀本项目的竞品调研流程、禁止无来源臆测条款、以及人工审批检查项。`,
        verifyCommandOrCheck: '在 GitHub Actions 面板手动点击 workflow_dispatch 试跑一次草稿模式',
        expectedOutput: '5 分钟内正常完成退出码 0，生成待审批草稿且未自动发送任何外部邮件。',
        pitfalls: [
          {
            symptom: '定时任务没设 timeout-minutes 卡死占满免费额度',
            cause: '外部网页响应挂起无超时限制。',
            fix: 'Job 级加 timeout-minutes: 5，单个请求加 AbortSignal.timeout(10000)。',
          },
        ],
        knowledgeIds: ['d4-k7', 'd7-k6', 'mig-k-cicd', 'd9-k5'],
      },
    ],
    finalChecklist: [
      '所有工具已按 readonly/write/dangerous 分级且入参经 Zod 校验',
      '外部网页工具已启用 HTTPS 与域名白名单防 SSRF',
      'Runner 强制限制 maxSteps、maxTokens 与重复调用熔断',
      '危险动作（发送/写库）均经 HITL 挂起并防重复批准执行',
      '每次运行保存脱敏 Trajectory 回放日志且通过 Mock 离线单测',
    ],
    nextExtensions: [
      '接入 MCP Server 把只读竞品库暴露给多种客户端复用',
      '增加多份周报之间的趋势对比图（价格变动时间轴）',
      '支持飞书/Slack 交互卡片直接点“批准/驳回”',
    ],
  },

  {
    id: 'offline-multicurrency-pwa',
    no: '07',
    title: '离线多币种记账看板 PWA（移动端安装 + 离线优先）',
    shortTitle: '离线记账 PWA',
    category: '离线 PWA 应用',
    difficulty: '进阶',
    estimatedTime: '1–2 个周末',
    tagline: '断网在飞机/地铁上也能秒记账、自动缓存资源、用 IndexedDB 本地存整数分多币种并装到手机主屏幕。',
    whatYouBuild:
      '你将打造一个隐私优先、离线可用的轻量记账 PWA：无登录零云端成本、支持 CNY/USD/EUR 等多币种整数最小单位记账、IndexedDB 持久化存储、月度支出分类统计、CSV 导入导出备份，以及可安装到 iOS/Android 桌面的 Web App Manifest 与 Service Worker。',
    honestScopeNote:
      '本教程坚持本地离线优先（零后端费用，数据全在用户设备）；若需换手机自动同步，请引导用户定期导出 JSON/CSV 备份，或作为 V2 自行接入加密云同步。',
    techStack: ['React + Vite', 'TypeScript', 'IndexedDB', 'Web App Manifest', 'Service Worker', 'SVG/CSS Chart'],
    prerequisites: [
      '熟悉 React 组件与 TypeScript 基础',
      '拥有现代手机或桌面 Chrome（用于测试 PWA 安装与离线断网）',
    ],
    accent: 'cyan',
    directoryTree: `pocket-ledger-pwa/
├── public/
│   ├── manifest.webmanifest  # PWA 安装清单（图标/主题色/display: standalone）
│   ├── sw.js                 # Service Worker：离线缓存应用外壳资源
│   └── icons/                # 192×192 与 512×512 PNG 应用图标
└── src/
    ├── ledger/
    │   ├── money.ts          # 多币种最小单位整数工具（防浮点误差）
    │   ├── db.ts             # 轻量 IndexedDB 读写与索引封装
    │   └── stats.ts          # 月度汇总与分类占比纯函数
    ├── utils/
    │   └── csvBackup.ts      # 安全 CSV 导出（防公式注入）与 JSON 备份恢复
    └── App.tsx               # 记一笔 + 分类汇总条形图 + 断网状态提示`,
    envExample: `# 纯前端离线 PWA，无后端密钥！
VITE_APP_VERSION=1.0.0`,
    coreSchemaOrConfig: {
      filename: 'public/manifest.webmanifest',
      language: 'json',
      note: '让浏览器识别这是一个可安装应用的关键配置；display 设为 standalone 即可隐藏地址栏体验接近原生 App。',
      code: `{
  "name": "随手记 · 离线多币种账本",
  "short_name": "随手记",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f8fafc",
  "theme_color": "#0284c7",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}`,
    },
    steps: [
      {
        stepNo: 1,
        title: '封装多币种最小单位整数算账工具',
        duration: '20 分钟',
        goal: 'CNY/USD 用“分”存整数，JPY（日元无小数）用“円”存整数，彻底消灭算错账。',
        exactActions: [
          '创建 src/ledger/money.ts，维护币种小数位数表（如 CNY:2, USD:2, JPY:0）。',
          '编写 parseAmountToMinor(input, currency) 和 formatMinorAmount(minor, currency)。',
          '禁止直接把两个不同币种的整数硬相加，统计时按币种分组展示！',
        ],
        codeSnippet: {
          filename: 'src/ledger/money.ts',
          language: 'ts',
          explain: '用字符串拆分避免 parseFloat("19.99") * 100 === 1998.9999999999998 的经典浮点坑。',
          code: `export type CurrencyCode = 'CNY' | 'USD' | 'EUR' | 'JPY';

export const CURRENCY_DECIMALS: Record<CurrencyCode, number> = {
  CNY: 2,
  USD: 2,
  EUR: 2,
  JPY: 0,
};

export function parseAmountToMinor(raw: string, currency: CurrencyCode): number | null {
  const trimmed = raw.trim();
  const decimals = CURRENCY_DECIMALS[currency];
  const pattern = decimals === 0 ? /^\\d+$/ : new RegExp(\`^\\\\d+(?:\\\\.\\\\d{1,\${decimals}})?$\`);
  if (!pattern.test(trimmed)) return null;
  const [whole, frac = ''] = trimmed.split('.');
  const minor = Number(whole) * 10 ** decimals + Number(frac.padEnd(decimals, '0'));
  return Number.isSafeInteger(minor) && minor > 0 ? minor : null;
}

export function formatMinorAmount(minor: number, currency: CurrencyCode): string {
  const decimals = CURRENCY_DECIMALS[currency];
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(minor / 10 ** decimals);
}`,
        },
        aiPrompt: `请给 src/ledger/money.ts 写单元测试，专门覆盖 19.99 USD（必须是 1999）、0.1+0.2 累加（必须是 30 分）、1500 JPY（必须是 1500 且拒绝 1500.5）以及负数/字母输入返回 null。`,
        verifyCommandOrCheck: 'npx tsx --test src/tests/money.test.ts',
        expectedOutput: '19.99 精准转为 1999 分，日元拒绝小数输入，所有断言通过。',
        pitfalls: [
          {
            symptom: '直接用 Math.round(Number("19.99") * 100) 虽然偶尔对但 1.005*100 会出错',
            cause: 'IEEE 754 二进制浮点数无法精确表示部分十进制小数。',
            fix: '用字符串按小数点拆分拼出整数（见上方代码）。',
          },
          {
            symptom: '把 100 USD 和 100 CNY 直接相加显示总支出 200',
            cause: '未按 currency 分组汇总。',
            fix: '月度报表必须按 currency 分桶显示，或引入用户显式确认的汇率快照再折算。',
          },
        ],
        knowledgeIds: ['d8-k1', 'mig-k-ts-types'],
      },
      {
        stepNo: 2,
        title: '用 IndexedDB 持久化账本流水',
        duration: '25 分钟',
        goal: '突破 localStorage 5MB 容量与同步阻塞限制，支持按月份高效检索成千上万条账单。',
        exactActions: [
          '新建 src/ledger/db.ts，创建数据库 pocket_ledger（version 1）与对象仓库 entries。',
          '为 monthKey（如 "2026-12"）建立索引，按月查账毫秒级响应。',
          '封装 addEntry、listEntriesByMonth、deleteEntry 三个 Promise 接口。',
        ],
        codeSnippet: {
          filename: 'src/ledger/db.ts',
          language: 'ts',
          explain: '零依赖原生 IndexedDB Promise 封装，异步不卡主线程，数据持久化存在用户设备本地。',
          code: `import type { CurrencyCode } from './money';

export interface LedgerEntry {
  id: string;
  date: string;        // YYYY-MM-DD
  monthKey: string;    // YYYY-MM
  kind: 'expense' | 'income';
  category: string;
  currency: CurrencyCode;
  amountMinor: number;
  note: string;
}

const DB_NAME = 'pocket_ledger_v1';
const STORE = 'entries';

export function openLedgerDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('by_month', 'monthKey', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function addLedgerEntry(entry: LedgerEntry): Promise<void> {
  const db = await openLedgerDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}`,
        },
        aiPrompt: `请补齐 src/ledger/db.ts 的 listEntriesByMonth(monthKey)、deleteLedgerEntry(id) 和 listAllEntries()（用于全量备份导出）。`,
        verifyCommandOrCheck: '写入 3 条记录后刷新页面，再打开 DevTools -> Application -> IndexedDB -> pocket_ledger_v1',
        expectedOutput: '可以看到 entries 对象仓库与 by_month 索引，刷新后记录完整保留。',
        pitfalls: [
          {
            symptom: '以后给表加字段想新建索引，但 onupgradeneeded 没再触发',
            cause: '修改了建表逻辑但忘记把 indexedDB.open(DB_NAME, 1) 的版本号升到 2。',
            fix: '每次修改仓库结构或索引必须递增版本号，并做好旧数据兼容。',
          },
        ],
        knowledgeIds: ['mig-k-browser-storage', 'mig-k-async'],
      },
      {
        stepNo: 3,
        title: '接入 Web App Manifest 与 Service Worker 离线缓存',
        duration: '25 分钟',
        goal: '断网状态下依然能正常打开页面并继续记账，支持手机“添加到主屏幕”。',
        exactActions: [
          '在 index.html 的 <head> 加上 <link rel="manifest" href="/manifest.webmanifest"> 和 theme-color。',
          '编写 public/sw.js，安装时缓存首页外壳，请求静态资源优先读缓存（断网兜底）。',
          '在 src/main.tsx 仅生产模式注册 /sw.js（防止开发时缓存旧代码搞晕自己）。',
        ],
        codeSnippet: {
          filename: 'public/sw.js',
          language: 'js',
          explain: '最小稳健缓存策略：带版本号的缓存桶，升级版本时自动清理旧缓存避免页面卡死在老版本。',
          code: `const CACHE_NAME = 'ledger-shell-v1';
const SHELL_ASSETS = ['/', '/index.html', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(SHELL_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).catch(() => caches.match('/index.html')))
  );
});`,
        },
        aiPrompt: `请帮我写一段安全的 Service Worker 注册代码（放 src/main.tsx），仅在 import.meta.env.PROD 时注册，并在检测到新版本时温和提示用户“点击刷新升级”。`,
        verifyCommandOrCheck: 'npm run build && 预览生产包 -> DevTools Application -> Service Workers 勾 Offline -> 刷新页面',
        expectedOutput: '断网状态下页面依然瞬间打开，继续新增一笔账单依然正常保存！',
        pitfalls: [
          {
            symptom: '开发阶段改了代码刷新页面却始终显示 10 分钟前的老页面',
            cause: '在 dev 环境也注册了缓存优先的 Service Worker。',
            fix: '只在生产构建（import.meta.env.PROD）启用 SW，调试时在 DevTools 勾选 Update on reload。',
          },
        ],
        knowledgeIds: ['d11-k4', 'd5-k7', 'mig-k-vite-env'],
      },
      {
        stepNo: 4,
        title: '做月度分类汇总看板与响应式图表',
        duration: '20 分钟',
        goal: '不用引入 200KB 重型图表库，用纯函数 + 语义化百分比进度条画出清爽的支出分布。',
        exactActions: [
          '编写 src/ledger/stats.ts：按币种过滤当前月支出，按 category 聚合降序排列并计算百分比。',
          '渲染移动端友好的分类进度条与数字汇总（使用 tabular-nums 对齐金额小数点）。',
        ],
        codeSnippet: {
          filename: 'src/ledger/stats.ts',
          language: 'ts',
          explain: '纯函数计算分类占比，零副作用，便于单元测试和后续换成任意图表库。',
          code: `import type { LedgerEntry } from './db';
import type { CurrencyCode } from './money';

export interface CategoryStat {
  category: string;
  totalMinor: number;
  percent: number;
}

export function computeExpenseByCategory(
  entries: LedgerEntry[],
  currency: CurrencyCode
): { totalMinor: number; items: CategoryStat[] } {
  const map = new Map<string, number>();
  let totalMinor = 0;
  for (const e of entries) {
    if (e.kind !== 'expense' || e.currency !== currency) continue;
    totalMinor += e.amountMinor;
    map.set(e.category, (map.get(e.category) ?? 0) + e.amountMinor);
  }
  const items = [...map.entries()]
    .map(([category, minor]) => ({
      category,
      totalMinor: minor,
      percent: totalMinor > 0 ? Math.round((minor / totalMinor) * 100) : 0,
    }))
    .sort((a, b) => b.totalMinor - a.totalMinor);
  return { totalMinor, items };
}`,
        },
        aiPrompt: `请帮我写一个手机端顺手的快速记账页面：大触控按键选择支出分类、自动聚焦金额数字键盘（inputMode="decimal"）、按币种切换月度分类汇总进度条。`,
        verifyCommandOrCheck: '在手机浏览器打开并点击金额输入框',
        expectedOutput: '自动弹出带小数点的数字键盘，录入后汇总条形图与总额实时跳变且对齐整齐。',
        pitfalls: [
          {
            symptom: '手机端用 type="number" 输完金额误触滚轮数字变了，或小数键盘缺失',
            cause: '浏览器对 number input 行为不一致。',
            fix: '推荐用 type="text" inputMode="decimal" 配合 parseAmountToMinor 严格校验。',
          },
        ],
        knowledgeIds: ['d5-k5', 'd5-k2', 'd5-k4'],
      },
      {
        stepNo: 5,
        title: '实现安全 CSV 导出（防公式注入）与 JSON 备份',
        duration: '20 分钟',
        goal: '让用户换手机或重装浏览器前一键备份；导出的 CSV 用 Excel 打开既无乱码也没有公式执行风险。',
        exactActions: [
          'CSV 内容头部加 UTF-8 BOM (\\uFEFF)，彻底解决 Excel 打开中文乱码。',
          '对以 =、+、-、@ 开头的备注字段加单引号转义，防御 CSV 公式注入。',
          '同时支持导出/导入完整 JSON 备份（包含校验逻辑，损坏文件不覆盖旧账本）。',
        ],
        codeSnippet: {
          filename: 'src/utils/csvBackup.ts',
          language: 'ts',
          explain: '这两个细节（BOM + 防公式注入）是业余导出工具和专业工程实现的典型分水岭。',
          code: `import type { LedgerEntry } from '../ledger/db';

function escapeCsvCell(raw: string): string {
  const safe = /^[=+\\-@\\t\\r]/.test(raw) ? \`'\${raw}\` : raw;
  return \`"\${safe.replace(/"/g, '""')}"\`;
}

export function entriesToCsv(entries: LedgerEntry[]): string {
  const header = ['日期', '收支', '分类', '币种', '最小单位金额', '备注'];
  const rows = entries.map((e) => [
    e.date,
    e.kind === 'expense' ? '支出' : '收入',
    e.category,
    e.currency,
    String(e.amountMinor),
    e.note,
  ]);
  const body = [header, ...rows].map((cols) => cols.map(escapeCsvCell).join(',')).join('\\r\\n');
  return \`\\uFEFF\${body}\`;
}`,
        },
        aiPrompt: `请帮我写一段 JSON 备份导入函数，校验数组结构与币种枚举后批量写入 IndexedDB，并在导入前在页面内展示“将导入 N 条记录”的二次确认。`,
        verifyCommandOrCheck: '新增一条备注为 "=SUM(1,2)" 的账单并导出 CSV',
        expectedOutput: '导出的 CSV 用 Excel 打开中文不乱码，备注显示为纯文本而非计算结果 3。',
        pitfalls: [
          {
            symptom: '客户清了一次浏览器缓存，一年记的账全没了',
            cause: '未提醒用户定期备份到本地文件或云盘。',
            fix: '在顶部放置醒目的“距上次备份 X 天 / 一键导出备份”温和提示条。',
          },
        ],
        knowledgeIds: ['q-k-exit-migration', 'd6-k7'],
      },
      {
        stepNo: 6,
        title: '部署 HTTPS 并在真机完成主屏幕安装测试',
        duration: '15 分钟',
        goal: '在 iPhone Safari / Android Chrome 完成真正的“装到桌面 -> 开飞行模式照常用”全链路验收。',
        exactActions: [
          '把 dist/ 部署到 Cloudflare Pages 或 Vercel（PWA 的 Service Worker 强制要求 HTTPS 协议！）。',
          'Android Chrome 打开网址点“安装应用”；iOS Safari 点分享 -> “添加到主屏幕”。',
          '打开飞行模式从桌面图标启动，记一笔账再关闭飞行模式确认记录仍在。',
        ],
        codeSnippet: {
          filename: 'verify-pwa.txt',
          language: 'plain',
          explain: '真机验收 3 动作：装到桌面 -> 没地址栏 -> 飞行模式冷启动能记账。',
          code: `1. 部署到 HTTPS（localhost 仅限本机测试，手机局域网 http 不会触发 SW！）
2. DevTools -> Application -> Manifest 检查无图标尺寸缺失警告
3. 手机主屏幕启动 -> 开启飞行模式 -> 新增一笔支出 -> 杀掉后台重开确认数据仍在`,
        },
        aiPrompt: `请帮我检查 Vite 构建配置，确保 public/manifest.webmanifest 与 public/icons/*.png 在打包后路径正确，并在部署平台给 sw.js 配置 Cache-Control: no-cache 以便用户及时收到更新。`,
        verifyCommandOrCheck: '在 Chrome DevTools -> Application -> Manifest 检查 Installability 提示',
        expectedOutput: '无任何 manifest 错误警告，真机桌面图标启动呈现 standalone 全屏沉浸外观。',
        pitfalls: [
          {
            symptom: '把 sw.js 也缓存了 1 年，导致发了新版所有用户半年收不到更新',
            cause: '静态托管给 sw.js 加了超长 immutable 缓存头。',
            fix: '给 /sw.js 和 /index.html 设置 Cache-Control: no-cache，仅对带哈希的 JS/CSS 资源长缓存。',
          },
        ],
        knowledgeIds: ['d9-k2', 'd2-k5', 'd11-k4', 'd5-k7'],
      },
    ],
    finalChecklist: [
      '多币种金额均使用最小单位整数存储，不直接跨币种硬相加',
      'IndexedDB 持久化存储并通过刷新/断网验证',
      'Service Worker 仅生产环境注册，sw.js 设置 no-cache 避免锁死旧版',
      'CSV 导出含 UTF-8 BOM 并转义公式注入字符',
      '已在 HTTPS 环境完成手机“添加到主屏幕”与飞行模式冷启动验证',
    ],
    nextExtensions: [
      '接入 Web Crypto AES-GCM 实现带口令的加密备份文件导入导出',
      '增加周期性固定账单提醒（房租/订阅月度模板）',
      '按需接入离线 OCR 拍小票草稿识别，用户核对后入账',
    ],
  },
];
