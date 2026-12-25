import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import { getHandbookChapter } from '../../data/beginnerHandbookData';
import {
  getStageKnowledgeEntries,
  SHORT_STAGE_NAMES,
} from '../../data/knowledgeChapterContent';
import {
  CROSS_CUTTING_DOMAIN_IDS,
  DOMAIN_ORTHOGONAL_NOTES,
  getStageMeta,
  getStageRelation,
  SHORT_DOMAIN_LABELS,
} from '../../data/knowledgeTaxonomy';
import { ASSET_LOCKED_STATS, FUSION_DECISIONS } from '../../data/masterSpecData';
import { KNOWLEDGE_DOMAINS } from '../../data/panoramaData';
import {
  REAL_KNOWLEDGE_BY_ID,
  REAL_KNOWLEDGE_ITEMS,
  REPO_GUIDE_STAGES,
  type RealKnowledgeKind,
} from '../../data/realKnowledgeIndex';
import { ITEM_INDEX } from '../../data/repoItemIndex';
import { ORIGINAL_SECTIONS } from '../../data/repoOriginalSections';
import { BIZ_TEMPLATES_FULL, TEMPLATE_ITEMS_FULL } from '../../data/repoTemplatesData';
import {
  CROSS_STAGE_THEME_GROUPS,
  getStageVisualGuide,
  STAGE_PHASE_META,
} from '../../data/stageVisualData';
import type { KnowledgeNavTarget, NavId, SelectedNode } from '../../types/panorama';
import { getTotalModuleCount } from '../../utils/metrics';
import { PRINCIPLE_LABS, type LabId } from '../../utils/principleLabs';
import { BeginnerChapterView } from '../BeginnerChapterView';
import { DomainRelationGraph } from '../DomainRelationGraph';
import { ErrorClinicPanel } from '../ErrorClinicPanel';
import { FullstackVisualMap } from '../FullstackVisualMap';
import { KnowledgeContentList } from '../KnowledgeContentList';
import { KnowledgeExamplesGallery } from '../KnowledgeExamplesGallery';
import { StageFlowDiagramSvg } from '../StageFlowDiagramSvg';
import { StageRoadmapDiagram } from '../StageRoadmapDiagram';
import { StageSectionTrack } from '../StageSectionTrack';
import { KNOWLEDGE_KIND_LABELS } from '../StatusChip';
import { SynthesisInsightsPanel } from '../SynthesisInsightsPanel';
import { TemplateLibraryPanel } from '../TemplateLibraryPanel';

type KnowledgeTab = 'handbook' | 'stages' | 'explore';
type StageLensTab = 'track' | 'items' | 'cross';
type ExploreSubTab = 'relations' | 'errors' | 'examples' | 'items' | 'templates';

interface KnowledgeViewProps {
  isDark: boolean;
  completedModules: string[];
  onToggleModule: (domainId: number, moduleIdx: number, name: string) => void;
  onNavigateTab: (nav: NavId) => void;
  onOpenProjectLab?: (labId: LabId) => void;
  watchlistIds: string[];
  onToggleWatchlist: (id: string, title: string) => void;
  onSelectNode: (node: SelectedNode) => void;
  navTarget?: KnowledgeNavTarget;
  onNotify: (msg: string) => void;
}

const SHORT_DOMAIN_NAMES = SHORT_DOMAIN_LABELS;

const CROSS_CUTTING_ITEM_COUNT = ITEM_INDEX.filter((r) =>
  (CROSS_CUTTING_DOMAIN_IDS as readonly number[]).includes(r[5])
).length;
const STAGE_MAPPED_ITEM_COUNT = ITEM_INDEX.length - CROSS_CUTTING_ITEM_COUNT;
const LEVEL_COUNTS = REAL_KNOWLEDGE_ITEMS.reduce<Record<string, number>>((acc, item) => {
  acc[item.level] = (acc[item.level] ?? 0) + 1;
  return acc;
}, {});

const KIND_FILTERS: Array<{ id: 'all' | RealKnowledgeKind | 'saved'; label: string }> = [
  { id: 'all', label: `全部 ${REAL_KNOWLEDGE_ITEMS.length}` },
  { id: 'knowledge', label: '知识' },
  { id: 'tool', label: '工具' },
  { id: 'concept', label: '概念' },
  { id: 'scenario', label: '场景' },
  { id: 'template', label: '模板' },
  { id: 'trouble', label: '排错' },
  { id: 'saved', label: '我的收藏' },
];

const LEVEL_FILTERS: Array<{ id: 'all' | '必备' | '常用' | '进阶' | '选修'; label: string }> = [
  { id: 'all', label: '全部等级' },
  { id: '必备', label: `必备 ${LEVEL_COUNTS['必备'] ?? 0}` },
  { id: '常用', label: `常用 ${LEVEL_COUNTS['常用'] ?? 0}` },
  { id: '进阶', label: `进阶 ${LEVEL_COUNTS['进阶'] ?? 0}` },
  { id: '选修', label: `选修 ${LEVEL_COUNTS['选修'] ?? 0}` },
];

const PAGE_SIZE = 18;

export function KnowledgeView({
  isDark,
  completedModules,
  onToggleModule,
  onNavigateTab,
  onOpenProjectLab,
  watchlistIds,
  onToggleWatchlist,
  onSelectNode,
  navTarget,
  onNotify,
}: KnowledgeViewProps) {
  const [activeTab, setActiveTab] = useState<KnowledgeTab>('handbook');
  const [stageLensTab, setStageLensTab] = useState<StageLensTab>('track');
  const [exploreSubTab, setExploreSubTab] = useState<ExploreSubTab>('relations');
  const [showMatrix, setShowMatrix] = useState(false);
  const [showCatalogCaliber, setShowCatalogCaliber] = useState(false);
  const [selectedDomainId, setSelectedDomainId] = useState<number>(1);
  const [highlightedExampleId, setHighlightedExampleId] = useState<string | undefined>(undefined);
  const [templateInitialQuery, setTemplateInitialQuery] = useState<string | undefined>(undefined);
  const [errorInitialQuery, setErrorInitialQuery] = useState<string | undefined>(undefined);
  const [selectedStageNo, setSelectedStageNo] = useState<number>(0);
  const [crossStageTheme, setCrossStageTheme] = useState<string>('agent-safety');

  useEffect(() => {
    if (!navTarget) return;
    if (navTarget.tab) setActiveTab(navTarget.tab);
    if (navTarget.exploreSubTab) setExploreSubTab(navTarget.exploreSubTab);
    if (navTarget.domainId && navTarget.domainId >= 1 && navTarget.domainId <= 8) {
      setSelectedDomainId(navTarget.domainId);
    }
    setHighlightedExampleId(navTarget.exampleId);
    if (navTarget.templateQuery !== undefined) {
      setTemplateInitialQuery(navTarget.templateQuery);
    }
    if (navTarget.errorQuery !== undefined) {
      setErrorInitialQuery(navTarget.errorQuery);
    }
  }, [navTarget?.nonce]);
  const [completedSectionIds, setCompletedSectionIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('alvibecoding:sections_done_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  });

  const handleToggleSectionDone = (secId: string) => {
    setCompletedSectionIds((prev) => {
      const exists = prev.includes(secId);
      const next = exists ? prev.filter((id) => id !== secId) : [...prev, secId];
      try {
        window.localStorage.setItem('alvibecoding:sections_done_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const [query, setQuery] = useState<string>('');
  const [kindFilter, setKindFilter] = useState<'all' | RealKnowledgeKind | 'saved'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | '必备' | '常用' | '进阶' | '选修'>('all');
  const [domainFilter, setDomainFilter] = useState<number | 'all'>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const chapterTopRef = useRef<HTMLDivElement | null>(null);

  const activeChapter = useMemo(
    () => getHandbookChapter(selectedDomainId),
    [selectedDomainId]
  );
  const totalModules = getTotalModuleCount(KNOWLEDGE_DOMAINS);
  const totalRead = completedModules.length;

  const selectedStage =
    REPO_GUIDE_STAGES.find((s) => s.no === selectedStageNo) ?? REPO_GUIDE_STAGES[0];
  const selectedStageMeta = getStageMeta(selectedStage.no);
  const selectedStageGuide = useMemo(
    () => getStageVisualGuide(selectedStage.no),
    [selectedStage.no]
  );
  const selectedStagePhase = STAGE_PHASE_META.find(
    (p) => p.id === selectedStageGuide.phase
  );
  const selectedStageLab = useMemo(
    () =>
      PRINCIPLE_LABS.find((l) => l.id === selectedStageMeta?.recommendedLabId) ??
      PRINCIPLE_LABS[0],
    [selectedStageMeta?.recommendedLabId]
  );
  const selectedStageSections = useMemo(
    () => ORIGINAL_SECTIONS.filter((s) => s.stageNo === selectedStage.no),
    [selectedStage.no]
  );
  const selectedStageEntries = useMemo(
    () => getStageKnowledgeEntries(selectedStage.no),
    [selectedStage.no]
  );
  const stageDetailRef = useRef<HTMLDivElement | null>(null);
  const selectStageAndScroll = (no: number) => {
    setSelectedStageNo(no);
    setActiveTab('stages');
    requestAnimationFrame(() => {
      stageDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };
  const crossStageSections = useMemo(
    () => ORIGINAL_SECTIONS.filter((s) => s.stageNo === null),
    []
  );
  const stageSectionCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const s of ORIGINAL_SECTIONS) {
      if (s.stageNo !== null) map.set(s.stageNo, (map.get(s.stageNo) ?? 0) + 1);
    }
    return map;
  }, []);

  const itemDomainMap = useMemo(() => {
    const map = new Map<string, { domainId: number; moduleName: string }>();
    for (const row of ITEM_INDEX) {
      map.set(row[0], { domainId: row[5], moduleName: row[6] });
    }
    return map;
  }, []);

  const domainItemCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const row of ITEM_INDEX) {
      map.set(row[5], (map.get(row[5]) ?? 0) + 1);
    }
    return KNOWLEDGE_DOMAINS.map((d) => ({
      id: d.id,
      name: SHORT_DOMAIN_NAMES[d.id] ?? d.title,
      count: map.get(d.id) ?? 0,
    }));
  }, []);
  const maxDomainItemCount = Math.max(...domainItemCounts.map((d) => d.count), 1);
  const totalTemplates = BIZ_TEMPLATES_FULL.length + TEMPLATE_ITEMS_FULL.length;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REAL_KNOWLEDGE_ITEMS.filter((item) => {
      if (domainFilter !== 'all' && itemDomainMap.get(item.id)?.domainId !== domainFilter) {
        return false;
      }
      if (kindFilter === 'saved' && !watchlistIds.includes(item.id)) return false;
      if (kindFilter !== 'all' && kindFilter !== 'saved' && item.kind !== kindFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (!q) return true;
      const meta = itemDomainMap.get(item.id);
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.practice ?? '').toLowerCase().includes(q) ||
        (meta?.moduleName ?? '').toLowerCase().includes(q)
      );
    });
  }, [query, kindFilter, levelFilter, domainFilter, watchlistIds, itemDomainMap]);

  const displayedItems = filteredItems.slice(0, visibleCount);

  const openLab = (labId: LabId) => {
    if (onOpenProjectLab) {
      onOpenProjectLab(labId);
    } else {
      onNavigateTab('projects');
    }
  };

  const jumpToDomainChapter = (domainId: number, shouldScroll = false) => {
    setSelectedDomainId(domainId);
    setActiveTab('handbook');
    if (shouldScroll) {
      requestAnimationFrame(() => {
        chapterTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Beginner-friendly editorial header + 4 clear tabs */}
      <header className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-5">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
            全栈知识图解手册
          </h2>
          <p className="text-sm text-slate-600 dark:text-blue-200/85 leading-relaxed">
            面向零基础小白的系统全栈内容：先用一张图看懂软件怎么拼起来，再用生活比方、流程图解、真实应用场景和正反对比把每部分彻底讲透。
          </p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-blue-200/75 tabular-nums pt-0.5">
            <span>8 大领域</span>
            <span aria-hidden="true">·</span>
            <span>10 个阶段</span>
            <span aria-hidden="true">·</span>
            <span>{REAL_KNOWLEDGE_ITEMS.length} 条知识</span>
            <span aria-hidden="true">·</span>
            <span>{ORIGINAL_SECTIONS.length} 节图解</span>
            <span aria-hidden="true">·</span>
            <span>32 实战示例</span>
            <span aria-hidden="true">·</span>
            <span>16 报错诊所</span>
            <span aria-hidden="true">·</span>
            <span>{totalTemplates} 套模板</span>
            <span aria-hidden="true">·</span>
            <span>收藏 {watchlistIds.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="知识体系视图切换"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/70 w-full sm:w-fit"
          >
          {(
            [
              ['handbook', '图解手册'],
              ['stages', '十阶段路线'],
              ['explore', '图谱与检索'],
            ] as const
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-blue-200 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-blue-200/80 tabular-nums shrink-0">
            <div className="flex items-center gap-2.5">
              <span>
                手册 <strong className="text-slate-900 dark:text-white">{totalRead}/{totalModules}</strong>
              </span>
              <div className="w-20 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.round((totalRead / Math.max(totalModules, 1)) * 100)}%` }}
                />
              </div>
            </div>
            <span className="text-slate-300 dark:text-blue-400/35" aria-hidden="true">|</span>
            <span>
              图解轨 <strong className="text-slate-900 dark:text-white">{completedSectionIds.length}/{ORIGINAL_SECTIONS.length}</strong>
            </span>
          </div>
        </div>
      </header>

      {/* TAB 1: Beginner Visual Handbook (Default!) */}
      {activeTab === 'handbook' && (
        <div className="space-y-6">
          <FullstackVisualMap
            selectedDomainId={selectedDomainId}
            onSelectDomain={(id) => jumpToDomainChapter(id, true)}
            completedModules={completedModules}
            isDark={isDark}
          />

          <div ref={chapterTopRef} className="scroll-mt-20">
            <BeginnerChapterView
              chapter={activeChapter}
              isDark={isDark}
              completedModules={completedModules}
              onToggleModule={onToggleModule}
              watchlistIds={watchlistIds}
              onToggleWatchlist={onToggleWatchlist}
              onSelectNode={onSelectNode}
              onOpenLab={openLab}
              onSelectNextDomain={(nextId) => {
                setHighlightedExampleId(undefined);
                jumpToDomainChapter(nextId, true);
              }}
              highlightedExampleId={highlightedExampleId}
              onNotify={onNotify}
            />
          </div>
        </div>
      )}

      {/* TAB 2: Full-Width Visual Stage 0–9 Curriculum & 8×10 Alignment Matrix */}
      {activeTab === 'stages' && (
        <div className="space-y-6">
          <section
            aria-label="十阶段技术学习主线"
            className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-6"
          >
            {/* Interactive Full-Route SVG Dependency Map */}
            <StageRoadmapDiagram
              selectedStageNo={selectedStage.no}
              stageSectionCounts={stageSectionCounts}
              isDark={isDark}
              onSelectStage={setSelectedStageNo}
            />

            {/* Selected Stage Visual Deep Dive */}
            <div
              ref={stageDetailRef}
              className="scroll-mt-20 pt-6 border-t border-slate-200/80 dark:border-blue-400/15 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-mono font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
                    <span>Stage {selectedStage.no} / 09</span>
                    {selectedStagePhase && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/40">
                          ·
                        </span>
                        <span>{selectedStagePhase.title}</span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300 dark:text-blue-400/40">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-blue-200/75">
                      {selectedStageGuide.paceHint}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {selectedStage.title}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-sky-100/90 leading-relaxed">
                    {selectedStageGuide.headline}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openLab(selectedStageLab.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>去项目实验：{selectedStageLab.shortTitle}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {selectedStageMeta?.orderNote && (
                <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                  <strong>顺序说明：</strong>
                  {selectedStageMeta.orderNote}
                </p>
              )}

              {/* Analogy & Concrete Milestone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl p-4 bg-slate-50/85 dark:bg-slate-950/45 border border-slate-200/80 dark:border-blue-400/20 space-y-1">
                  <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                    生活比方 · 一眼看懂
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-700 dark:text-blue-100/90 leading-relaxed">
                    {selectedStageGuide.analogy}
                  </p>
                </div>
                <div className="rounded-xl p-4 bg-slate-50/85 dark:bg-slate-950/45 border border-slate-200/80 dark:border-blue-400/20 space-y-1">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    学完能亲手做出
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-700 dark:text-blue-100/90 leading-relaxed">
                    {selectedStageGuide.milestoneDemo}
                  </p>
                </div>
              </div>

              {/* 4-Step SVG Diagram + Knowledge Level, Kind & Module Bars */}
              <StageFlowDiagramSvg
                guide={selectedStageGuide}
                entries={selectedStageEntries}
                isDark={isDark}
              />

              {/* Clean Prereq / Output / Domain cross-links */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-3 pt-1 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold text-slate-500 dark:text-blue-200/70">
                    前置要求
                  </span>
                  <p className="text-slate-800 dark:text-blue-100 mt-0.5">
                    {selectedStage.prereq}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-slate-500 dark:text-blue-200/70">
                    阶段产出
                  </span>
                  <p className="text-slate-800 dark:text-blue-100 mt-0.5">
                    {selectedStage.output}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-slate-500 dark:text-blue-200/70">
                    对应图解手册章节
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                    {selectedStageMeta?.primaryDomains.map((dId) => (
                      <button
                        key={`dp-${dId}`}
                        type="button"
                        onClick={() => jumpToDomainChapter(dId)}
                        className="font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
                      >
                        ● 0{dId} {SHORT_DOMAIN_NAMES[dId]}
                      </button>
                    ))}
                    {selectedStageMeta?.supportDomains.map((dId) => (
                      <button
                        key={`ds-${dId}`}
                        type="button"
                        onClick={() => jumpToDomainChapter(dId)}
                        className="text-slate-600 dark:text-blue-200 hover:text-blue-700 dark:hover:text-sky-300 hover:underline whitespace-nowrap shrink-0"
                      >
                        ○ 0{dId} {SHORT_DOMAIN_NAMES[dId]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Clean 3-tab intra-stage workspace switcher (eliminates huge vertical stack) */}
            <div className="pt-5 border-t border-slate-200/80 dark:border-blue-400/15 space-y-4">
              <div
                role="tablist"
                aria-label="本阶段内容视图切换"
                className="flex items-center gap-x-5 gap-y-2 flex-wrap border-b border-slate-200/75 dark:border-blue-400/15 text-xs sm:text-[13px]"
              >
                {(
                  [
                    ['track', `章节图解轨（${selectedStageSections.length} 节）`],
                    ['items', `关联知识条目（${selectedStageEntries.length} 条）`],
                    ['cross', `跨阶段专题（${crossStageSections.length} 节）`],
                  ] as const
                ).map(([id, label]) => {
                  const active = stageLensTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStageLensTab(id)}
                      className={`pb-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        active
                          ? 'border-blue-600 text-blue-700 dark:text-sky-300 font-bold'
                          : 'border-transparent text-slate-500 dark:text-blue-200/70 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {stageLensTab === 'track' && (
                <div className="space-y-3 scroll-mt-28">
                  <p className="text-xs text-slate-500 dark:text-blue-200/75">
                    点上方编号从左到右逐节推进；展开即可查看该节核心图解、避坑要点与关联真实条目。
                  </p>
                  <StageSectionTrack
                    trackKey={`stage-${selectedStage.no}`}
                    sections={selectedStageSections}
                    stageEntries={selectedStageEntries}
                    isDark={isDark}
                    completedSectionIds={completedSectionIds}
                    onToggleSectionDone={handleToggleSectionDone}
                    onSelectNode={onSelectNode}
                    showProgressRail
                    autoExpandFirst
                  />
                </div>
              )}

              {stageLensTab === 'items' && (
                <KnowledgeContentList
                  key={`stage-${selectedStage.no}`}
                  title={`本阶段关联知识条目（${selectedStageEntries.length} 条）`}
                  subtitle="按主题模块与等级展示本阶段相关核心结论、实操建议与延伸阅读"
                  entries={selectedStageEntries}
                  watchlistIds={watchlistIds}
                  onToggleWatchlist={onToggleWatchlist}
                  onSelectNode={onSelectNode}
                  initialLimit={12}
                />
              )}

              {stageLensTab === 'cross' && crossStageSections.length > 0 && (
                <div className="space-y-4">
                  <div
                    role="tablist"
                    aria-label="跨阶段专项主题切换"
                    className="flex items-center gap-x-4 gap-y-2 flex-wrap text-xs"
                  >
                    {CROSS_STAGE_THEME_GROUPS.map((group) => {
                      const active = crossStageTheme === group.id;
                      return (
                        <button
                          key={group.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCrossStageTheme(group.id)}
                          className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                            active
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200/80 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {group.title} {group.secIds.length}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      role="tab"
                      aria-selected={crossStageTheme === 'all'}
                      onClick={() => setCrossStageTheme('all')}
                      className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        crossStageTheme === 'all'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200/80 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      全部 {crossStageSections.length}
                    </button>
                  </div>

                  {(() => {
                    const visibleGroups =
                      crossStageTheme === 'all'
                        ? CROSS_STAGE_THEME_GROUPS
                        : CROSS_STAGE_THEME_GROUPS.filter((g) => g.id === crossStageTheme);
                    return (
                      <div
                        className={`grid grid-cols-1 gap-6 ${
                          visibleGroups.length > 1 ? 'lg:grid-cols-2' : ''
                        }`}
                      >
                        {visibleGroups.map((group) => {
                          const items = group.secIds
                            .map((id) => crossStageSections.find((s) => s.secId === id))
                            .filter((s): s is (typeof crossStageSections)[number] => Boolean(s));
                          return (
                            <div key={group.id} className="space-y-2.5">
                              <div>
                                <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                                  {group.title}
                                </h5>
                                <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
                                  {group.subtitle}
                                </p>
                              </div>
                              <StageSectionTrack
                                trackKey={`cross-${group.id}`}
                                sections={items}
                                stageEntries={selectedStageEntries}
                                isDark={isDark}
                                completedSectionIds={completedSectionIds}
                                onToggleSectionDone={handleToggleSectionDone}
                                onSelectNode={onSelectNode}
                                showProgressRail={false}
                                autoExpandFirst={false}
                                compactColumns={visibleGroups.length === 1}
                              />
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Prev / Next Stage Navigation Bar */}
            <div className="pt-5 border-t border-slate-200/80 dark:border-blue-400/15 flex flex-wrap items-center justify-between gap-3 text-xs">
              {selectedStage.no > 0 ? (
                <button
                  type="button"
                  onClick={() => selectStageAndScroll(selectedStage.no - 1)}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-blue-100 hover:text-blue-700 dark:hover:text-sky-300 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>
                    上一阶段：S{selectedStage.no - 1} {SHORT_STAGE_NAMES[selectedStage.no - 1]}
                  </span>
                </button>
              ) : (
                <span className="text-slate-400 dark:text-blue-200/50">已是最早起步阶段</span>
              )}

              {selectedStage.no < 9 ? (
                <button
                  type="button"
                  onClick={() => selectStageAndScroll(selectedStage.no + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  <span>
                    下一阶段：S{selectedStage.no + 1} {SHORT_STAGE_NAMES[selectedStage.no + 1]}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigateTab('projects')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                >
                  <span>前往「实战项目」综合演练</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </section>

          <div className="rounded-xl px-5 py-4 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1 max-w-3xl">
              <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                十阶段覆盖 {STAGE_MAPPED_ITEM_COUNT} 条技术实现条目；其余 {CROSS_CUTTING_ITEM_COUNT} 条属全程横贯能力
              </div>
              <p className="text-slate-600 dark:text-blue-200/80 leading-relaxed">
                「02 产品与需求」与「05 AI 协作开发」不绑定单一技术阶段，而是贯穿从构思到上线迭代的全流程。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {CROSS_CUTTING_DOMAIN_IDS.map((dId) => (
                <button
                  key={dId}
                  type="button"
                  onClick={() => jumpToDomainChapter(dId)}
                  className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300 hover:underline whitespace-nowrap shrink-0 tabular-nums"
                >
                  <span>
                    0{dId} {SHORT_DOMAIN_NAMES[dId]}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('explore');
                  setExploreSubTab('relations');
                  setShowMatrix(true);
                }}
                className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
              >
                <span>查看 8×10 映射矩阵</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Relations, Collapsible 8×10 Matrix, 431 Catalog Search & 55 Templates */}
      {activeTab === 'explore' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['relations', '领域关系与对照'],
                ['errors', '报错诊所'],
                ['examples', '32 实战示例'],
                ['items', '431 条检索'],
                ['templates', '55 套模板'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setExploreSubTab(id)}
                aria-pressed={exploreSubTab === id}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  exploreSubTab === id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-[#0f2554]/90 border border-slate-200 dark:border-blue-400/20 text-slate-700 dark:text-blue-100 hover:bg-blue-50 dark:hover:bg-blue-900/35'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {exploreSubTab === 'relations' && (
            <div className="space-y-6">
              <DomainRelationGraph
                isDark={isDark}
                onSelectNode={onSelectNode}
                onJumpToChapter={(domainId) => jumpToDomainChapter(domainId, true)}
              />

              {/* Collapsible Bidirectional Mapping Matrix: 8 Domains × Stage 0–9 */}
              <section
                aria-label="八大领域与十阶段映射矩阵"
                className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                      八大领域 × 十阶段映射矩阵
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-0.5">
                      点击领域直达「图解手册」，点击阶段直达「十阶段路线」（02 产品与 05 AI 协作属于横贯能力）
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-expanded={showMatrix}
                    onClick={() => setShowMatrix((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-sky-200 hover:bg-slate-50 dark:hover:bg-blue-900/30 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{showMatrix ? '收起矩阵' : '展开 8×10 矩阵'}</span>
                    {showMatrix ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showMatrix && (
                  <div className="space-y-3 pt-2 border-t border-slate-200/75 dark:border-blue-400/15">
                    <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-blue-200/80 tabular-nums">
                      <span>
                        <span className="text-blue-600 dark:text-sky-300 font-bold">●</span> 主归属
                      </span>
                      <span>
                        <span className="text-slate-400 dark:text-blue-300/60">○</span> 交叉支撑
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse min-w-[680px]">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-blue-400/20 text-slate-600 dark:text-blue-200/80">
                            <th className="py-2.5 pr-3 text-left font-semibold w-44">图解手册章节</th>
                            {REPO_GUIDE_STAGES.map((stage) => {
                              const activeCol = selectedStageNo === stage.no;
                              return (
                                <th key={stage.no} className="py-2 px-1 text-center font-mono">
                                  <button
                                    type="button"
                                    onClick={() => selectStageAndScroll(stage.no)}
                                    title={`S${stage.no}：${stage.title}`}
                                    className={`px-2 py-1 rounded-md transition-colors ${
                                      activeCol
                                        ? 'bg-blue-600 text-white font-bold'
                                        : 'hover:bg-slate-100 dark:hover:bg-blue-900/40'
                                    }`}
                                  >
                                    S{stage.no}
                                  </button>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-blue-400/10">
                          {KNOWLEDGE_DOMAINS.map((domain) => {
                            const isCross = DOMAIN_ORTHOGONAL_NOTES[domain.id]?.isCrossCutting;
                            return (
                              <tr key={domain.id}>
                                <td className="py-2.5 pr-3">
                                  <button
                                    type="button"
                                    onClick={() => jumpToDomainChapter(domain.id, true)}
                                    className="text-left hover:text-blue-700 dark:hover:text-sky-300 transition-colors flex items-baseline gap-1.5"
                                  >
                                    <span className="font-mono text-slate-400 dark:text-blue-200/60">
                                      0{domain.id}
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                      {SHORT_DOMAIN_NAMES[domain.id]}
                                    </span>
                                    {isCross && (
                                      <span className="text-[11px] text-amber-700 dark:text-amber-300">
                                        横贯
                                      </span>
                                    )}
                                  </button>
                                </td>
                                {REPO_GUIDE_STAGES.map((stage) => {
                                  const rel = getStageRelation(domain.id, stage.no);
                                  const activeCol = selectedStageNo === stage.no;
                                  return (
                                    <td
                                      key={`${domain.id}-${stage.no}`}
                                      className={`py-2 px-1 text-center transition-colors ${
                                        activeCol ? 'bg-blue-50/75 dark:bg-sky-500/10' : ''
                                      }`}
                                    >
                                      {rel === 'none' ? (
                                        <span
                                          className="text-slate-200 dark:text-blue-200/15"
                                          aria-hidden="true"
                                        >
                                          ·
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => selectStageAndScroll(stage.no)}
                                          aria-label={`领域 0${domain.id} ${SHORT_DOMAIN_NAMES[domain.id]} 与 Stage ${stage.no} 为${rel === 'primary' ? '主归属' : '交叉支撑'}关系`}
                                          className={`w-7 h-7 inline-flex items-center justify-center rounded-md transition-colors hover:bg-blue-100 dark:hover:bg-blue-900/45 ${
                                            rel === 'primary'
                                              ? 'text-blue-600 dark:text-sky-300 font-bold text-sm'
                                              : 'text-slate-500 dark:text-blue-200/75 text-xs'
                                          }`}
                                        >
                                          {rel === 'primary' ? '●' : '○'}
                                        </button>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>

              <SynthesisInsightsPanel onSelectNode={onSelectNode} />

              <div className="rounded-xl px-5 py-3.5 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-slate-600 dark:text-blue-200/80">
                  想把这些抽象原理直接用进真实项目？「实战项目」提供了 6 阶递进实验室与业务模拟器。
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('projects')}
                  className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
                >
                  <span>前往实战项目工作台</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {exploreSubTab === 'items' && (
            <section className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#0f2554]/90 border border-slate-200/90 dark:border-blue-400/20 shadow-sm space-y-5">
              {/* Visual 8-Domain Distribution Chart (clickable filter!) */}
              <div className="rounded-xl p-4 bg-slate-50/80 dark:bg-slate-950/45 border border-slate-200/75 dark:border-blue-400/15 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    八大领域知识分布图（点击任意柱条快速筛选）
                  </div>
                  {domainFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => {
                        setDomainFilter('all');
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline"
                    >
                      查看全部 8 个领域
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                  {domainItemCounts.map((d) => {
                    const active = domainFilter === d.id;
                    const barPct = Math.max(12, Math.round((d.count / maxDomainItemCount) * 100));
                    return (
                      <button
                        key={d.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setDomainFilter((prev) => (prev === d.id ? 'all' : d.id));
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className={`text-left p-2.5 rounded-lg border transition-colors space-y-1.5 ${
                          active
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-white dark:bg-[#0f2554]/80 border-slate-200/80 dark:border-blue-400/20 text-slate-800 dark:text-blue-100 hover:border-blue-400 dark:hover:border-sky-400/50'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-1 text-[11px] font-mono tabular-nums">
                          <span className={active ? 'text-blue-100' : 'text-slate-400 dark:text-blue-200/65'}>
                            0{d.id}
                          </span>
                          <span className="font-bold">{d.count}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              active ? 'bg-white' : 'bg-blue-600 dark:bg-sky-400'
                            }`}
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                        <div className="text-[11px] font-semibold truncate">{d.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collapsible 431 Asset Reconciliation & Caliber Disclosure (moved from former 缺口与口径) */}
              <div className="rounded-xl border border-slate-200/80 dark:border-blue-400/15 bg-slate-50/60 dark:bg-slate-950/35 px-4 py-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-600 dark:text-blue-200/80 tabular-nums">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      知识库总数：{ASSET_LOCKED_STATS.total} 条
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {ASSET_LOCKED_STATS.originalTotal} − {ASSET_LOCKED_STATS.prunedTotal} 精简对账
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>零死链</span>
                    <span aria-hidden="true">·</span>
                    <span>最近复核 {ASSET_LOCKED_STATS.reviewDate}</span>
                  </div>
                  <button
                    type="button"
                    aria-expanded={showCatalogCaliber}
                    onClick={() => setShowCatalogCaliber((v) => !v)}
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>{showCatalogCaliber ? '收起对账详情' : '展开口径与分母说明'}</span>
                    {showCatalogCaliber ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showCatalogCaliber && (
                  <div className="pt-3 border-t border-slate-200/75 dark:border-blue-400/15 space-y-3 text-xs">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                      <div className="rounded-lg p-3 bg-white dark:bg-slate-900/60 border border-slate-200/75 dark:border-blue-400/15 space-y-2">
                        <div className="font-bold text-slate-900 dark:text-white">按内容形态（合计 431）</div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {ASSET_LOCKED_STATS.byKind.map((k) => (
                            <div key={k.label} className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 dark:bg-slate-950/60">
                              <span className="text-slate-600 dark:text-blue-200/80">{k.label}</span>
                              <span className="font-mono font-bold text-blue-700 dark:text-sky-300 tabular-nums">{k.count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-lg p-3 bg-white dark:bg-slate-900/60 border border-slate-200/75 dark:border-blue-400/15 space-y-2">
                        <div className="font-bold text-slate-900 dark:text-white">按重要性等级</div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {ASSET_LOCKED_STATS.byLevel.map((lv) => (
                            <div key={lv.label} className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 dark:bg-slate-950/60">
                              <span className="text-slate-600 dark:text-blue-200/80">{lv.label}</span>
                              <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">{lv.count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-lg p-3 bg-white dark:bg-slate-900/60 border border-slate-200/75 dark:border-blue-400/15 space-y-2">
                        <div className="font-bold text-slate-900 dark:text-white">进度分母隔离（互不混算）</div>
                        <div className="space-y-1">
                          {ASSET_LOCKED_STATS.isolatedProgressDenominators.map((d) => (
                            <div key={d.label} className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-slate-600 dark:text-blue-200/80 truncate">{d.label}</span>
                              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums shrink-0">{d.count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {FUSION_DECISIONS.buckets.map((b) => (
                        <div key={b.label} className="rounded-lg p-3 bg-white dark:bg-slate-900/60 border border-slate-200/75 dark:border-blue-400/15 space-y-1">
                          <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                            <span>{b.label}</span>
                            <span className="font-mono text-blue-700 dark:text-sky-300 tabular-nums">{b.count} 类</span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-blue-200/80">{b.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder="检索知识 ID、标题、模块、实操建议或排错关键词..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-blue-400/25 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <select
                  aria-label="按等级筛选"
                  value={levelFilter}
                  onChange={(e) => {
                    setLevelFilter(e.target.value as typeof levelFilter);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-blue-400/25 text-slate-800 dark:text-white"
                >
                  {LEVEL_FILTERS.map((lv) => (
                    <option key={lv.id} value={lv.id}>
                      {lv.label}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-slate-500 dark:text-blue-200/75 tabular-nums shrink-0">
                  匹配 {filteredItems.length} 条
                </span>
              </div>

              <div
                role="group"
                aria-label="按条目类型筛选"
                className="flex flex-wrap gap-x-4 gap-y-2 border-b border-slate-200/75 dark:border-blue-400/15 pb-2 text-xs"
              >
                {KIND_FILTERS.map((kf) => (
                  <button
                    key={kf.id}
                    type="button"
                    aria-pressed={kindFilter === kf.id}
                    onClick={() => {
                      setKindFilter(kf.id);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      kindFilter === kf.id
                        ? 'border-blue-600 text-blue-700 dark:text-sky-300 font-bold'
                        : 'border-transparent text-slate-500 dark:text-blue-200/70 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {kf.label}
                  </button>
                ))}
              </div>

              {displayedItems.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-blue-200/75">
                  未找到匹配条目，请放宽关键词或筛选条件。
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-blue-400/10">
                  {displayedItems.map((item) => {
                    const isSaved = watchlistIds.includes(item.id);
                    const meta = itemDomainMap.get(item.id);
                    return (
                      <article
                        key={item.id}
                        className="py-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-blue-900/15 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-blue-200/70 tabular-nums">
                            <span className="font-medium text-blue-700 dark:text-sky-300">
                              {KNOWLEDGE_KIND_LABELS[item.kind]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                item.level === '必备' ? 'font-semibold text-slate-900 dark:text-white' : ''
                              }
                            >
                              {item.level}
                            </span>
                            {meta && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  0{meta.domainId} {SHORT_DOMAIN_NAMES[meta.domainId]} / {meta.moduleName}
                                </span>
                              </>
                            )}
                          </div>
                          <button
                            type="button"
                            title={item.id}
                            onClick={() => onSelectNode({ kind: 'knowledgeItem', payload: { id: item.id } })}
                            className="text-left text-sm font-bold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-300 leading-snug transition-colors"
                          >
                            {item.title}
                          </button>
                          <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-blue-100/90">
                            {item.summary}
                          </p>
                          {item.practice && item.practice.trim().length > 0 && (
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-blue-200/80">
                              <strong className="text-emerald-700 dark:text-emerald-300">
                                实操建议：
                              </strong>
                              {item.practice}
                            </p>
                          )}
                          {item.related.length > 0 && (
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] pt-0.5">
                              <span className="text-slate-400 dark:text-blue-200/60">延伸阅读</span>
                              {item.related.slice(0, 4).map((relId) => {
                                const relTitle = REAL_KNOWLEDGE_BY_ID[relId]?.title ?? relId;
                                return (
                                  <button
                                    key={relId}
                                    type="button"
                                    title={relId}
                                    onClick={() =>
                                      onSelectNode({ kind: 'knowledgeItem', payload: { id: relId } })
                                    }
                                    className="font-medium text-blue-700 dark:text-sky-300 hover:underline text-left"
                                  >
                                    {relTitle}
                                  </button>
                                );
                              })}
                              {item.related.length > 4 && (
                                <span className="text-slate-400 dark:text-blue-200/55 tabular-nums">
                                  +{item.related.length - 4}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleWatchlist(item.id, item.title)}
                          aria-label={isSaved ? `取消收藏 ${item.title}` : `收藏 ${item.title}`}
                          className={`p-2 rounded-lg transition-colors shrink-0 ${
                            isSaved
                              ? 'text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15'
                              : 'text-slate-400 hover:text-blue-600 dark:hover:text-sky-300 hover:bg-slate-100 dark:hover:bg-white/10'
                          }`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}

              {visibleCount < filteredItems.length && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-blue-400/25 text-slate-700 dark:text-sky-200 hover:bg-slate-50 dark:hover:bg-blue-900/35 tabular-nums"
                  >
                    加载更多（剩余 {filteredItems.length - visibleCount} 条）
                  </button>
                </div>
              )}
            </section>
          )}

          {exploreSubTab === 'errors' && (
            <ErrorClinicPanel
              initialQuery={errorInitialQuery}
              initialNonce={navTarget?.nonce}
              onSelectNode={onSelectNode}
              onJumpToExample={(domainId, exampleId) => {
                setSelectedDomainId(domainId);
                setHighlightedExampleId(exampleId);
                setActiveTab('handbook');
              }}
            />
          )}

          {exploreSubTab === 'examples' && (
            <KnowledgeExamplesGallery
              mode="all"
              highlightedExampleId={highlightedExampleId}
              onSelectNode={onSelectNode}
              onNotify={onNotify}
            />
          )}

          {exploreSubTab === 'templates' && (
            <TemplateLibraryPanel
              onNotify={onNotify}
              initialQuery={templateInitialQuery}
              initialNonce={navTarget?.nonce}
            />
          )}
        </div>
      )}
    </div>
  );
}
