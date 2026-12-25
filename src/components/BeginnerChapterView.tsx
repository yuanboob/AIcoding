import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  XCircle,
} from 'lucide-react';
import { DOMAIN_PRINCIPLE_GUIDES } from '../data/absorbedGuidesData';
import { HANDBOOK_CHAPTERS, type HandbookChapter } from '../data/beginnerHandbookData';
import { getDomainKnowledgeGroups } from '../data/knowledgeChapterContent';
import { KNOWLEDGE_DOMAINS } from '../data/panoramaData';
import { REAL_KNOWLEDGE_BY_ID } from '../data/realKnowledgeIndex';
import { GAP_REFINED_NODES } from '../data/repoSynthesisData';
import type { SelectedNode } from '../types/panorama';
import { PRINCIPLE_LABS, type LabId } from '../utils/principleLabs';
import { CodeBlock } from './CodeBlock';
import { DomainDiagramSvg } from './DomainDiagramSvg';
import { DomainVisualSchemaSvg } from './DomainVisualSchemaSvg';
import { KnowledgeContentList } from './KnowledgeContentList';
import {
  CopySnippetButton,
  KnowledgeExamplesGallery,
} from './KnowledgeExamplesGallery';

interface BeginnerChapterViewProps {
  chapter: HandbookChapter;
  isDark: boolean;
  completedModules: string[];
  onToggleModule: (domainId: number, moduleIdx: number, name: string) => void;
  watchlistIds: string[];
  onToggleWatchlist: (id: string, title: string) => void;
  onSelectNode: (node: SelectedNode) => void;
  onOpenLab: (labId: LabId) => void;
  onSelectNextDomain: (domainId: number) => void;
  highlightedExampleId?: string;
  onNotify?: (msg: string) => void;
}

export function BeginnerChapterView({
  chapter,
  isDark,
  completedModules,
  onToggleModule,
  watchlistIds,
  onToggleWatchlist,
  onSelectNode,
  onOpenLab,
  onSelectNextDomain,
  highlightedExampleId,
  onNotify,
}: BeginnerChapterViewProps) {
  const [showFullCatalog, setShowFullCatalog] = useState(false);
  const [localHighlightExId, setLocalHighlightExId] = useState<string | undefined>(
    highlightedExampleId
  );
  const [expandedLessonIds, setExpandedLessonIds] = useState<string[]>(() =>
    chapter.lessons[0] ? [chapter.lessons[0].id] : []
  );

  useEffect(() => {
    setExpandedLessonIds(chapter.lessons[0] ? [chapter.lessons[0].id] : []);
    setShowFullCatalog(false);
  }, [chapter.domainId, chapter.lessons]);

  useEffect(() => {
    setLocalHighlightExId(highlightedExampleId);
  }, [highlightedExampleId]);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleJumpToExample = (exampleId: string) => {
    setLocalHighlightExId(exampleId);
    window.setTimeout(() => {
      document.getElementById(`example-${exampleId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
  };

  const allLessonsExpanded =
    chapter.lessons.length > 0 && expandedLessonIds.length === chapter.lessons.length;

  const toggleLesson = (id: string) => {
    setExpandedLessonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAllLessons = () => {
    if (allLessonsExpanded) {
      setExpandedLessonIds(chapter.lessons[0] ? [chapter.lessons[0].id] : []);
    } else {
      setExpandedLessonIds(chapter.lessons.map((l) => l.id));
    }
  };

  const domainRecord = KNOWLEDGE_DOMAINS.find((d) => d.id === chapter.domainId);
  const matchingLab =
    PRINCIPLE_LABS.find((l) => l.id === chapter.labId) ?? PRINCIPLE_LABS[0];

  const domainEntries = useMemo(
    () => getDomainKnowledgeGroups(chapter.domainId).flatMap((g) => g.entries),
    [chapter.domainId]
  );

  const chapterGuides = useMemo(
    () => DOMAIN_PRINCIPLE_GUIDES.filter((g) => g.domainId === chapter.domainId),
    [chapter.domainId]
  );

  const chapterRefinedNodes = useMemo(
    () => GAP_REFINED_NODES.filter((n) => n.domainNo === chapter.domainId),
    [chapter.domainId]
  );

  const chapterStats = useMemo(() => {
    const levelCounts = { 必备: 0, 常用: 0, 进阶: 0, 选修: 0 };
    const kindCounts = new Map<string, number>();
    for (const e of domainEntries) {
      if (e.item.level in levelCounts) {
        levelCounts[e.item.level as keyof typeof levelCounts] += 1;
      }
      kindCounts.set(e.item.kind, (kindCounts.get(e.item.kind) ?? 0) + 1);
    }
    return { total: domainEntries.length, levelCounts, kindCounts };
  }, [domainEntries]);

  const prevDomainId = chapter.domainId > 1 ? chapter.domainId - 1 : 8;
  const nextDomainId = chapter.domainId < 8 ? chapter.domainId + 1 : 1;
  const nextDomainTitle =
    KNOWLEDGE_DOMAINS.find((d) => d.id === nextDomainId)?.title ?? '下一章';

  return (
    <article
      aria-label={`第 ${chapter.domainId} 章：${chapter.title}`}
      className="rounded-2xl bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm overflow-hidden"
    >
      {/* Compact 8-Chapter Quick-Jump Rail with per-chapter mastery */}
      <nav
        aria-label="八章图解手册快速切换"
        className="px-4 sm:px-6 py-2.5 bg-slate-50/90 dark:bg-slate-950/45 border-b border-slate-200/80 dark:border-blue-400/15 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
      >
        {HANDBOOK_CHAPTERS.map((ch) => {
          const dom = KNOWLEDGE_DOMAINS.find((d) => d.id === ch.domainId);
          const done = dom
            ? dom.modules.filter((_, i) => completedModules.includes(`${ch.domainId}-${i}`)).length
            : 0;
          const total = dom?.modules.length ?? 0;
          const active = ch.domainId === chapter.domainId;
          return (
            <button
              key={ch.domainId}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelectNextDomain(ch.domainId)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-blue-200 hover:bg-slate-200/70 dark:hover:bg-blue-900/40'
              }`}
            >
              <span className="font-mono opacity-80">0{ch.domainId}</span>
              <span>{ch.shortTitle}</span>
              {total > 0 && (
                <span
                  className={`font-mono text-[10px] ${
                    active ? 'text-blue-100' : done === total ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-60'
                  }`}
                >
                  {done}/{total}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Compact sticky in-chapter quick-jump rail */}
      <div
        role="navigation"
        aria-label="本章内容快捷跳转"
        className="sticky top-[56px] sm:top-[64px] z-20 px-4 sm:px-6 py-2 bg-white/95 dark:bg-[#0b1f48]/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-blue-400/15 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar"
      >
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium">
          {(
            [
              ['ch-diagrams', '图解'],
              ['ch-scene', '场景'],
              ['ch-lessons', '精讲'],
              ['ch-examples', '实战示例'],
              ['ch-starter', '上手路线'],
              ['ch-catalog', '完整条目'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(id)}
              className="px-2.5 py-1 rounded-md text-slate-600 dark:text-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/45 hover:text-blue-700 dark:hover:text-sky-200 whitespace-nowrap shrink-0 transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
        <span className="hidden md:inline text-[11px] font-mono text-slate-400 dark:text-blue-300/70 whitespace-nowrap shrink-0">
          0{chapter.domainId} · {chapter.shortTitle}
        </span>
      </div>

      {/* 1. Chapter Hero + Everyday Metaphor + Knowledge Scale Bar */}
      <div id="ch-diagrams" className="scroll-mt-28 p-5 sm:p-8 space-y-6 border-b border-slate-200/80 dark:border-blue-400/15">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2.5 text-xs font-mono font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
              <span>第 0{chapter.domainId} 章 / 共 08 章</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/40">
                ·
              </span>
              <span>{chapter.shortTitle}</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
              {chapter.title}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-blue-100/85 leading-relaxed">
              {chapter.roleTagline}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenLab(matchingLab.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>动手模拟：{matchingLab.shortTitle}</span>
          </button>
        </div>

        {/* Compact data-driven chapter composition bar */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-blue-200/80 tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-semibold text-slate-900 dark:text-white">
                本章涵盖 {chapterStats.total} 条知识
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/35">
                ·
              </span>
              <span>必备 {chapterStats.levelCounts.必备}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/35">
                ·
              </span>
              <span>常用 {chapterStats.levelCounts.常用}</span>
              {chapterStats.levelCounts.进阶 > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/35">
                    ·
                  </span>
                  <span>进阶 {chapterStats.levelCounts.进阶}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 dark:text-blue-200/70">
              <span>知识 {chapterStats.kindCounts.get('knowledge') ?? 0}</span>
              <span>工具 {chapterStats.kindCounts.get('tool') ?? 0}</span>
              <span>排错 {chapterStats.kindCounts.get('trouble') ?? 0}</span>
              <span>模板 {chapterStats.kindCounts.get('template') ?? 0}</span>
            </div>
          </div>
          <div
            className="w-full h-2 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800/80"
            role="img"
            aria-label={`本章必备 ${chapterStats.levelCounts.必备} 条，常用 ${chapterStats.levelCounts.常用} 条，进阶 ${chapterStats.levelCounts.进阶} 条`}
          >
            {(
              [
                ['必备', 'bg-blue-600 dark:bg-sky-500'],
                ['常用', 'bg-indigo-400 dark:bg-indigo-400'],
                ['进阶', 'bg-amber-500 dark:bg-amber-400'],
                ['选修', 'bg-slate-400 dark:bg-slate-500'],
              ] as const
            ).map(([lv, cls]) => {
              const count = chapterStats.levelCounts[lv];
              if (count <= 0 || chapterStats.total <= 0) return null;
              return (
                <div
                  key={lv}
                  title={`${lv}：${count} 条`}
                  className={`${cls} h-full`}
                  style={{ width: `${(count / chapterStats.total) * 100}%` }}
                />
              );
            })}
          </div>
        </div>

        {/* Vivid everyday metaphor (surface tint, no thick left bar) */}
        <div className="rounded-xl p-4 sm:p-5 bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/65 dark:border-amber-400/20 space-y-1.5">
          <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
            一分钟打比方 · {chapter.metaphorTitle}
          </div>
          <p className="text-sm leading-relaxed text-amber-950/90 dark:text-amber-100/90">
            {chapter.metaphorBody}
          </p>
        </div>

        {/* Bespoke interactive step-by-step visual diagram */}
        <DomainDiagramSvg
          domainId={chapter.domainId}
          isDark={isDark}
          onSelectNode={onSelectNode}
        />

        {/* Second complementary visual mechanics diagram for this domain */}
        <DomainVisualSchemaSvg
          domainId={chapter.domainId}
          isDark={isDark}
          onSelectExample={handleJumpToExample}
        />
      </div>

      {/* 2. Real-World SaaS Walkthrough + Beginner FAQs */}
      <div id="ch-scene" className="scroll-mt-28 p-5 sm:p-8 space-y-6 border-b border-slate-200/80 dark:border-blue-400/15">
        <div className="space-y-3">
          <div>
            <div className="text-xs font-semibold text-blue-700 dark:text-sky-300">
              演练产品里它长什么样
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              场景演练：{chapter.saasWalkthrough.product}
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-blue-200/75 mt-1">
              {chapter.saasWalkthrough.scene}
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 pt-1">
            {chapter.saasWalkthrough.steps.map((text, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 py-2 border-b border-slate-100 dark:border-blue-400/10 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-blue-100/90"
              >
                <span className="font-mono font-bold text-blue-700 dark:text-sky-300 shrink-0 tabular-nums mt-0.5">
                  0{idx + 1}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-3 pt-2">
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            小白最容易问的 3 个问题
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
            {chapter.faqs.map((faq) => (
              <div
                key={faq.q}
                className="space-y-1.5 pt-3 border-t border-slate-200/75 dark:border-blue-400/15"
              >
                <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {faq.q}
                </div>
                <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-blue-100/85">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Deep Plain-Language Lessons (Accordion for progressive disclosure) */}
      <div id="ch-lessons" className="scroll-mt-28 p-5 sm:p-8 space-y-4 border-b border-slate-200/80 dark:border-blue-400/15">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
              本章核心精讲 · 共 {chapter.lessons.length} 节
            </div>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight">
              把原理、应用和常见踩坑一次性讲透
            </h4>
          </div>
          <button
            type="button"
            onClick={toggleAllLessons}
            className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
          >
            {allLessonsExpanded ? '仅保留首节展开' : `展开全部 ${chapter.lessons.length} 节`}
          </button>
        </div>

        <div className="divide-y divide-slate-200/85 dark:divide-blue-400/15 border-t border-slate-200/75 dark:border-blue-400/15">
          {chapter.lessons.map((lesson, idx) => {
            const isOpen = expandedLessonIds.includes(lesson.id);
            return (
              <section key={lesson.id} className="py-3">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleLesson(lesson.id)}
                  className="w-full text-left flex items-center justify-between gap-4 py-1.5 rounded-lg hover:bg-slate-50/75 dark:hover:bg-blue-900/20 px-2 -mx-2 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <h5 className="text-base font-bold text-slate-900 dark:text-white leading-snug tabular-nums">
                      {chapter.domainId}.{idx + 1} {lesson.title}
                    </h5>
                    {!isOpen && (
                      <p className="text-xs text-slate-500 dark:text-blue-200/75 truncate">
                        {lesson.explanation}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-slate-400 dark:text-blue-300/70 inline-flex items-center gap-1 text-xs font-medium">
                    <span className="hidden sm:inline">{isOpen ? '收起' : '展开'}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="pt-3 pb-3 space-y-4">
                    <div className="space-y-2 max-w-4xl">
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-blue-100/90">
                        {lesson.explanation}
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-blue-200/85">
                        <strong className="text-slate-900 dark:text-white">真实应用：</strong>
                        {lesson.realWorldApp}
                      </p>
                    </div>

                    {/* Annotated mini-example */}
                    <div className="rounded-xl overflow-hidden bg-slate-900 text-slate-100 border border-slate-800 dark:border-blue-400/20">
                      <div className="px-4 py-2 bg-slate-800/80 text-[11px] font-medium text-slate-300 border-b border-slate-700/80 flex items-center justify-between gap-2">
                        <span className="truncate">{lesson.exampleLabel}</span>
                        <CopySnippetButton text={lesson.exampleCode} onNotify={onNotify} />
                      </div>
                      <CodeBlock
                        code={lesson.exampleCode}
                        language={lesson.exampleLabel.toLowerCase().includes('sql') ? 'sql' : lesson.exampleLabel.toLowerCase().includes('bash') || lesson.exampleLabel.toLowerCase().includes('终端') || lesson.exampleLabel.toLowerCase().includes('命令') ? 'bash' : lesson.exampleLabel.toLowerCase().includes('yaml') || lesson.exampleLabel.toLowerCase().includes('docker') || lesson.exampleLabel.toLowerCase().includes('env') ? 'yaml' : 'ts'}
                      />
                    </div>

                    {/* Wrong vs Right pitfall contrast */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px] leading-relaxed">
                      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50/75 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-400/25">
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-rose-800 dark:text-rose-300">常见翻车：</span>
                          <span className="text-rose-950/90 dark:text-rose-100/90">{lesson.wrongWay}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50/75 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-400/25">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-emerald-800 dark:text-emerald-300">正确做法：</span>
                          <span className="text-emerald-950/90 dark:text-emerald-100/90">{lesson.rightWay}</span>
                        </div>
                      </div>
                    </div>

                    {/* Anchored real knowledge titles */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                      <span className="text-slate-500 dark:text-blue-200/70">延伸知识点：</span>
                      {lesson.knowledgeIds.map((id) => {
                        const title = REAL_KNOWLEDGE_BY_ID[id]?.title ?? id;
                        return (
                          <button
                            key={id}
                            type="button"
                            title={id}
                            onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                            className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                          >
                            {title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {/* 3.5 Rich Copyable Worked Examples (4 per domain, with anti-pattern contrast) */}
      <div id="ch-examples" className="scroll-mt-28 p-5 sm:p-8 border-b border-slate-200/80 dark:border-blue-400/15">
        <KnowledgeExamplesGallery
          mode="domain"
          domainId={chapter.domainId}
          highlightedExampleId={localHighlightExId}
          onSelectNode={onSelectNode}
          onNotify={onNotify}
        />
      </div>

      {/* 4. Minimal 3-Step Starter Path + Quiet Lab Tip + Reading Checkboxes */}
      <div id="ch-starter" className="scroll-mt-28 p-5 sm:p-8 space-y-6 bg-slate-50/60 dark:bg-slate-950/30 border-b border-slate-200/80 dark:border-blue-400/15">
        <div className="space-y-3">
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            给小白的 3 步最小上手路线
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {chapter.starterSteps.map((step) => (
              <div
                key={step.stage}
                className="space-y-1.5 pt-3 border-t border-slate-300/70 dark:border-blue-400/25"
              >
                <div className="text-xs font-bold text-blue-700 dark:text-sky-300">
                  {step.stage}
                </div>
                <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-blue-50">
                  {step.action}
                </p>
                <p className="text-[11.5px] text-slate-500 dark:text-blue-200/75">
                  完成标志：{step.doneSignal}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quiet inline tip referencing the chapter lab (single primary CTA lives in chapter hero) */}
        <p className="pt-3 border-t border-slate-200/80 dark:border-blue-400/15 text-xs text-slate-600 dark:text-blue-200/80 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">实验提示：</strong>
          {chapter.labPrompt}{' '}
          <button
            type="button"
            onClick={() => onOpenLab(matchingLab.id)}
            className="font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap"
          >
            去「{matchingLab.shortTitle}」试一试 →
          </button>
        </p>

        {/* Optional lightweight reading checkmarks */}
        {domainRecord && (
          <div className="pt-4 border-t border-slate-200/80 dark:border-blue-400/15 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-blue-200/75">
              本章阅读进度（点击标记已读，仅存本地）
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {domainRecord.modules.map((mod, mIdx) => {
                const isDone = completedModules.includes(`${chapter.domainId}-${mIdx}`);
                return (
                  <button
                    key={mod}
                    type="button"
                    aria-pressed={isDone}
                    onClick={() => onToggleModule(chapter.domainId, mIdx, mod)}
                    className="inline-flex items-center gap-1.5 text-xs hover:text-blue-700 dark:hover:text-sky-300 transition-colors"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        isDone
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-300 dark:text-blue-300/35'
                      }`}
                    />
                    <span
                      className={
                        isDone
                          ? 'text-emerald-800 dark:text-emerald-200 font-medium'
                          : 'text-slate-700 dark:text-blue-100'
                      }
                    >
                      {mod}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4.5 Domain-Specific Engineering Principles & Advanced Guides (absorbed from former 缺口与口径) */}
      {(chapterRefinedNodes.length > 0 || chapterGuides.length > 0) && (
        <section
          aria-label="本章进阶专题与工程边界"
          className="px-5 sm:px-8 py-6 bg-slate-50/60 dark:bg-slate-950/35 border-t border-slate-200/80 dark:border-blue-400/15 space-y-5"
        >
          <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
              本章进阶工程边界与选型参考
            </h4>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              围绕本域实战补齐的约束、对比表与验收依据（不阻塞首版入门，按需对照查阅）
            </p>
          </div>

          {chapterGuides.map((guide) => (
            <div
              key={guide.id}
              className="rounded-xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/85 border border-slate-200/85 dark:border-blue-400/20 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-sky-300">
                      {guide.tier}
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      {guide.title}
                    </h5>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-1">
                    {guide.subtitle}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-blue-100/90">
                {guide.summary}
              </p>

              <div className="overflow-x-auto rounded-lg border border-slate-200/80 dark:border-blue-400/20">
                <table className="w-full text-left text-xs border-collapse min-w-[600px]">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-900/80 text-slate-900 dark:text-white">
                      {guide.headers.map((h) => (
                        <th
                          key={h}
                          className="px-3 py-2 font-bold border-b border-slate-200 dark:border-blue-400/20 whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-blue-400/10">
                    {guide.rows.map((row) => (
                      <tr key={row[0]} className="bg-white dark:bg-slate-950/35">
                        {row.map((cell, ci) => (
                          <td
                            key={`${row[0]}-${ci}`}
                            className={`px-3 py-2 align-top leading-relaxed ${
                              ci === 0
                                ? 'font-semibold text-slate-900 dark:text-white whitespace-nowrap'
                                : 'text-slate-600 dark:text-blue-100/85'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed pt-0.5">
                <p className="text-slate-800 dark:text-blue-50">
                  <strong className="text-emerald-700 dark:text-emerald-300">判断原则：</strong>
                  {guide.decisionRule}
                </p>
                <p className="text-rose-700 dark:text-rose-300">
                  <strong>常见误区：</strong>
                  {guide.pitfall}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pt-2 border-t border-slate-100 dark:border-blue-400/10">
                <span className="text-slate-400 dark:text-blue-200/60">关联条目：</span>
                {guide.knowledgeIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    title={id}
                    onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                    className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                  >
                    {REAL_KNOWLEDGE_BY_ID[id]?.title ?? id}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {chapterRefinedNodes.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {chapterRefinedNodes.map((node) => (
                <div
                  key={node.key}
                  className="rounded-xl p-4 bg-white dark:bg-[#0f2554]/85 border border-slate-200/85 dark:border-blue-400/20 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-blue-200/75">
                      <span className="font-mono font-semibold text-blue-700 dark:text-sky-300">
                        {node.ability}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{node.form}</span>
                      <span aria-hidden="true">·</span>
                      <span>{node.status}</span>
                    </div>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {node.title}
                    </h5>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-100/85">
                      {node.summary}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-800 dark:text-blue-50">
                      <strong className="text-slate-900 dark:text-white">核心约束：</strong>
                      {node.principle}
                    </p>
                    <p className="text-xs leading-relaxed text-emerald-700 dark:text-emerald-300">
                      <strong>验收依据：</strong>
                      {node.acceptance[0]}
                    </p>
                    <p className="text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                      <strong>易踩坑：</strong>
                      {node.pitfall}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pt-2 border-t border-slate-100 dark:border-blue-400/10">
                    {node.knowledgeIds.map((id) => (
                      <button
                        key={id}
                        type="button"
                        title={id}
                        onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id } })}
                        className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                      >
                        {REAL_KNOWLEDGE_BY_ID[id]?.title ?? id} →
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 5. Collapsible Full Reference Catalog + Next Chapter */}
      <div id="ch-catalog" className="scroll-mt-28 p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            aria-expanded={showFullCatalog}
            onClick={() => setShowFullCatalog((v) => !v)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 dark:text-sky-300 hover:underline tabular-nums"
          >
            <span>
              {showFullCatalog ? '收起' : '展开'}本域完整参考条目库（{domainEntries.length} 条真实知识/工具/排错/模板）
            </span>
            {showFullCatalog ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setShowFullCatalog(false);
                onSelectNextDomain(prevDomainId);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-blue-200 hover:text-blue-700 dark:hover:text-sky-300 whitespace-nowrap shrink-0 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>上一章：0{prevDomainId}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowFullCatalog(false);
                onSelectNextDomain(nextDomainId);
              }}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-300 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>下一章：0{nextDomainId} {nextDomainTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showFullCatalog && (
          <div className="pt-4 border-t border-slate-200/75 dark:border-blue-400/15">
            <KnowledgeContentList
              key={`handbook-ref-${chapter.domainId}`}
              title={`0${chapter.domainId} ${chapter.title} · 完整参考条目`}
              subtitle={`按主题模块与类型查阅本域全部 ${domainEntries.length} 条索引`}
              entries={domainEntries}
              watchlistIds={watchlistIds}
              onToggleWatchlist={onToggleWatchlist}
              onSelectNode={onSelectNode}
              initialLimit={12}
            />
          </div>
        )}
      </div>
    </article>
  );
}
