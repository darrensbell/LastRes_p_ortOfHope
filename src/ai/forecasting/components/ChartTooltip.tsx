import React from "react";
import { formatCurrency } from "../../../utils/currency";
import { Granularity } from "../hooks/useChartData";

interface Props {
  active?: boolean;
  payload?: any[];
  label?: string;
  granularity: Granularity;
}

const ChartTooltip: React.FC<Props> = ({
  active,
  payload,
  label,
  granularity,
}) => {
  if (active && payload && payload.length) {
    const pt = payload[0].payload;
    const dateLabel = new Date(label!).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
    });

    return (
      <div className="bg-slate-900/95 border border-white/10 p-4 rounded-xl shadow-2xl max-w-xs z-50">
        <p className="font-bold text-white mb-3 border-b border-white/10 pb-1">
          {dateLabel}
        </p>

        <div className="space-y-1 text-xs mb-4">
          <div className="flex justify-between gap-6 text-emerald-400">
            <span>Actual:</span>
            <span className="font-mono font-bold">
              {formatCurrency(pt.actual_daily)}
            </span>
          </div>
          <div className="flex justify-between gap-6 text-slate-500">
            <span>Cumul:</span>
            <span className="font-mono">
              {formatCurrency(pt.cumulative_actual)}
            </span>
          </div>
        </div>

        <div className="space-y-1 text-xs mb-4">
          <div className="flex justify-between gap-6 text-amber-400">
            <span>Required:</span>
            <span className="font-mono font-bold">
              {formatCurrency(pt.target_daily)}
            </span>
          </div>
          <div className="flex justify-between gap-6 text-slate-500">
            <span>Cumul:</span>
            <span className="font-mono">
              {formatCurrency(pt.cumulative_target)}
            </span>
          </div>
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between gap-6 text-pink-400">
            <span>AI Fcst:</span>
            <span className="font-mono font-bold">
              {formatCurrency(pt.ai_daily)}
            </span>
          </div>
          <div className="flex justify-between gap-6 text-slate-500">
            <span>Cumul:</span>
            <span className="font-mono">
              {formatCurrency(pt.cumulative_ai)}
            </span>
          </div>
        </div>

        {pt.note && granularity === "day" && (
          <div className="mt-3 pt-2 border-t border-white/10 text-xs text-slate-400 italic flex items-start gap-2">
            <span className="text-amber-500">●</span>"{pt.note}"
          </div>
        )}
      </div>
    );
  }
  return null;
};

export default ChartTooltip;
