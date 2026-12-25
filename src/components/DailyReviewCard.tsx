import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { SelectedNode } from '../types/panorama';
import {
  EMPTY_DAILY_REVIEW_STATE,
  QUIZ_DOMAIN_LABELS,
  getDomainMasterySummary,
  getMasteryStats,
  pickDailyQuizQuestions,
  recordQuizAnswer,
  type DailyReviewState,
} from '../utils/dailyQuiz';
import { EXTRA_STORAGE_KEYS, STORAGE_SYNC_EVENT } from '../utils/learningSystem';

const STORAGE_KEY = EXTRA_STORAGE_KEYS.dailyReview;

function loadReviewState(): DailyReviewState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DAILY_REVIEW_STATE;
    const parsed = JSON.parse(raw) as Partial<DailyReviewState>;
    return {
      lastReviewedDate: typeof parsed.lastReviewedDate === 'string' ? parsed.lastReviewedDate : '',
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      answeredCorrect:
        parsed.answeredCorrect && typeof parsed.answeredCorrect === 'object'
          ? parsed.answeredCorrect
          : {},
      reviewCounts:
        parsed.reviewCounts && typeof parsed.reviewCounts === 'object' ? parsed.reviewCounts : {},
    };
  } catch {
    return EMPTY_DAILY_REVIEW_STATE;
  }
}

interface DailyReviewCardProps {
  onSelectNode: (node: SelectedNode) => void;
}

export function DailyReviewCard({ onSelectNode }: DailyReviewCardProps) {
  const [state, setState] = useState<DailyReviewState>(loadReviewState);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [domainFilter, setDomainFilter] = useState<'all' | number>('all');
  const [unmasteredOnly, setUnmasteredOnly] = useState<boolean>(false);
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [sessionSeedOffset, setSessionSeedOffset] = useState<number>(0);
  const [syncTick, setSyncTick] = useState<number>(0);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const onRestore = () => {
      setState(loadReviewState());
      setPickedOption(null);
      setRoundIdx(0);
      setSyncTick((t) => t + 1);
    };
    window.addEventListener(STORAGE_SYNC_EVENT, onRestore);
    return () => window.removeEventListener(STORAGE_SYNC_EVENT, onRestore);
  }, []);

  const mastery = useMemo(() => getMasteryStats(state), [state]);
  const domainSummary = useMemo(() => getDomainMasterySummary(state), [state]);

  const todayQuestions = useMemo(() => {
    const pseudoDate =
      sessionSeedOffset === 0
        ? undefined
        : new Date(Date.now() + sessionSeedOffset * 86_400_000).toISOString().slice(0, 10);
    return pickDailyQuizQuestions(state, 3, pseudoDate, { domainFilter, unmasteredOnly });
    // Intentionally regenerate batch only when filter, seed, or backup sync changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionSeedOffset, domainFilter, unmasteredOnly, syncTick]);

  const currentQ = todayQuestions[roundIdx % Math.max(1, todayQuestions.length)];
  const answered = pickedOption !== null;
  const isCorrect = currentQ ? pickedOption === currentQ.correctIndex : false;

  const handleFilterDomain = (next: 'all' | number) => {
    setDomainFilter(next);
    setRoundIdx(0);
    setPickedOption(null);
    setConfirmReset(false);
  };

  const handleChoose = (idx: number) => {
    if (!currentQ || answered) return;
    setPickedOption(idx);
    const correct = idx === currentQ.correctIndex;
    setState((prev) => recordQuizAnswer(prev, currentQ.id, correct));
  };

  const handleNext = () => {
    setPickedOption(null);
    if (roundIdx + 1 < todayQuestions.length) {
      setRoundIdx((i) => i + 1);
    } else {
      setRoundIdx(0);
      setSessionSeedOffset((s) => s + 1);
    }
  };

  const handleResetQuiz = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setState(EMPTY_DAILY_REVIEW_STATE);
    setPickedOption(null);
    setRoundIdx(0);
    setDomainFilter('all');
    setUnmasteredOnly(false);
    setConfirmReset(false);
    setSyncTick((t) => t + 1);
  };

  return (
    <section
      id="daily-review-section"
      className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f2554]/90 border border-blue-100 dark:border-blue-400/20 shadow-sm space-y-3 scroll-mt-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
              <span>今日 3 题情景自测与间隔复习</span>
              <span className="text-[11px] font-mono font-semibold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                连续 {state.streakDays} 天
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-blue-200/80 tabular-nums">
              已掌握八大领域核心场景 {mastery.mastered} / {mastery.total} 题（{mastery.percent}%）
              {mastery.wrongCount > 0 ? ` · 待重练错题 ${mastery.wrongCount} 道` : ''} · 进度纳入全局 JSON 备份
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0"
        >
          <span>{expanded ? '收起自测' : '开始今日自测'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {expanded && currentQ && (
        <div className="pt-3 border-t border-slate-100 dark:border-blue-400/15 space-y-3">
          {/* Domain filter & progress strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="按知识领域筛选自测题"
            >
              <button
                type="button"
                aria-pressed={domainFilter === 'all'}
                onClick={() => handleFilterDomain('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors tabular-nums ${
                  domainFilter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                全部 {mastery.mastered}/{mastery.total}
              </button>
              {domainSummary.map((d) => {
                const active = domainFilter === d.domainId;
                const done = d.mastered === d.total;
                const shortLabel = QUIZ_DOMAIN_LABELS[d.domainId]?.slice(0, 2) ?? `0${d.domainId}`;
                return (
                  <button
                    key={d.domainId}
                    type="button"
                    aria-pressed={active}
                    title={QUIZ_DOMAIN_LABELS[d.domainId]}
                    onClick={() => handleFilterDomain(d.domainId)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-mono font-semibold transition-colors tabular-nums ${
                      active
                        ? 'bg-blue-600 text-white'
                        : done
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-400/30'
                          : 'bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-blue-200 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {shortLabel} {d.mastered}/{d.total}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-pressed={unmasteredOnly}
              onClick={() => {
                setUnmasteredOnly((prev) => !prev);
                setRoundIdx(0);
                setPickedOption(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                unmasteredOnly
                  ? 'bg-amber-500/15 border-amber-400 text-amber-800 dark:text-amber-200'
                  : 'border-slate-200 dark:border-blue-400/20 text-slate-600 dark:text-blue-200/80 hover:border-amber-400'
              }`}
            >
              {unmasteredOnly ? '仅未掌握：开' : '仅看错题/未做'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
              本组第 {roundIdx + 1} / {todayQuestions.length} 题 ·{' '}
              {QUIZ_DOMAIN_LABELS[currentQ.domainId] ?? `领域 0${currentQ.domainId}`}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPickedOption(null);
                  setRoundIdx(0);
                  setSessionSeedOffset((s) => s + 1);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600 dark:text-blue-200/75 dark:hover:text-sky-300"
              >
                <RefreshCw className="w-3 h-3" />
                <span>换一组题</span>
              </button>
              {mastery.attempted > 0 && (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors ${
                    confirmReset
                      ? 'bg-rose-600 text-white hover:bg-rose-500'
                      : 'text-slate-400 hover:text-rose-600 dark:text-blue-200/55 dark:hover:text-rose-300'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{confirmReset ? '再次点击确认重置' : '重置自测'}</span>
                </button>
              )}
            </div>
          </div>

          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
            {currentQ.scenario}
          </p>

          <div className="grid grid-cols-1 gap-2">
            {currentQ.options.map((opt, idx) => {
              const selected = pickedOption === idx;
              const isRightOpt = idx === currentQ.correctIndex;
              let styleClass =
                'border-slate-200 dark:border-blue-400/20 bg-slate-50/75 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 hover:border-blue-400';
              if (answered) {
                if (isRightOpt) {
                  styleClass =
                    'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                } else if (selected) {
                  styleClass =
                    'border-rose-400 bg-rose-50 dark:bg-rose-500/15 text-rose-950 dark:text-rose-100';
                } else {
                  styleClass =
                    'border-slate-200/60 dark:border-blue-400/10 bg-slate-50/40 dark:bg-slate-900/25 text-slate-400 dark:text-slate-500';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleChoose(idx)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-[13px] font-medium transition-colors flex items-start gap-2.5 ${styleClass}`}
                >
                  <span className="font-mono font-bold shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span className="flex-1 leading-relaxed">{opt}</span>
                  {answered && isRightOpt && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {answered && selected && !isRightOpt && (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-500/10 border border-blue-200/80 dark:border-blue-400/25 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {isCorrect ? '回答正确！' : '这次选错了，记下来下次再考一次：'}
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-blue-100/90">
                {currentQ.explanation}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onSelectNode({ kind: 'knowledgeItem', payload: { id: currentQ.knowledgeId } })
                  }
                  className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline"
                >
                  打开关联知识条目详解 →
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  <span>{roundIdx + 1 < todayQuestions.length ? '下一题' : '再来一组'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
