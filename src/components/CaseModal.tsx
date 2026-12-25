import { Trophy, X } from 'lucide-react';
import { OrderAssistantSimulator } from './OrderAssistantSimulator';

interface CaseModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function CaseModal({ open, onClose, onNotify }: CaseModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="团长订单助手在线实战演练"
        className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-blue-400/30 bg-white dark:bg-[#0b1f48] text-slate-900 dark:text-white"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold">
                演练案例：团长订单助手
              </h3>
              <p className="text-xs text-slate-500 dark:text-blue-200/80">
                虚构演练/蓝图场景：体验前端接龙订单结构化提取、异常补全与自动采购汇总
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-blue-200 transition-colors"
            aria-label="关闭案例演示弹窗"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <OrderAssistantSimulator onNotify={onNotify} />
      </div>
    </div>
  );
}
