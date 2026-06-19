import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface AriaInsightBadgeProps {
  insight: string | null;
  isLoading: boolean;
  error?: string | null;
  title?: string;
}

export const AriaInsightBadge: React.FC<AriaInsightBadgeProps> = ({
  insight,
  isLoading,
  error,
  title = 'ARIA Coach',
}) => {
  if (!isLoading && !insight && !error) return null;

  return (
    <div className="mt-4 rounded-xl border border-violet-500/20 bg-violet-900/10 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-violet-500/10">
        <Sparkles className="w-3.5 h-3.5 text-violet-400" />
        <span className="text-[10px] font-black text-violet-400 uppercase tracking-widest">{title}</span>
      </div>

      <div className="px-4 py-3">
        {isLoading && (
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-violet-400 animate-spin flex-shrink-0" />
            <span className="text-xs text-slate-500 animate-pulse">Analizando tu día...</span>
          </div>
        )}

        {!isLoading && insight && (
          <p className="text-xs text-slate-300 leading-relaxed">{insight}</p>
        )}

        {!isLoading && error && (
          <p className="text-xs text-red-400/80">{error}</p>
        )}
      </div>
    </div>
  );
};
