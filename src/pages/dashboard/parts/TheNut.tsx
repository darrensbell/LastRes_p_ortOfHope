import React from "react";
import GlassCard from "../../../components/UI/GlassCard";
import { formatCurrency } from "../../../utils/currency";

interface Props {
  revenue: number;
  target: number; // The Nut
}

const TheNut: React.FC<Props> = ({ revenue, target }) => {
  // Assume The Nut (Breakeven) is 70% of target for visualization if not explicitly defined
  const breakeven = target * 0.7;

  const widthRecoup = (Math.min(revenue, breakeven) / target) * 100;
  const widthProfit = (Math.max(0, revenue - breakeven) / target) * 100;

  return (
    <GlassCard
      className="p-5 flex flex-col justify-center h-full"
      status={revenue >= breakeven ? "good" : "neutral"}
    >
      <div className="flex justify-between items-end mb-2">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            The Nut (Recoupment)
          </h3>
          <div className="text-2xl font-black text-white tabular-nums tracking-tight">
            {formatCurrency(revenue)}
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-500 font-mono">
            Target: {formatCurrency(target)}
          </span>
        </div>
      </div>

      <div className="relative h-4 bg-slate-900 rounded-sm overflow-hidden border border-white/5">
        {/* Markers */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/20 z-10"
          style={{ left: "70%" }}
          title="Breakeven Point"
        ></div>

        {/* Recoup Bar (Amber) */}
        <div
          className="absolute top-0 left-0 bottom-0 bg-amber-500 transition-all duration-1000"
          style={{ width: `${widthRecoup}%` }}
        ></div>

        {/* Profit Bar (Green) */}
        <div
          className="absolute top-0 bottom-0 bg-emerald-500 transition-all duration-1000"
          style={{ left: `${widthRecoup}%`, width: `${widthProfit}%` }}
        ></div>
      </div>

      <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono uppercase">
        <span>Recouping</span>
        <span>Profit Zone</span>
      </div>
    </GlassCard>
  );
};

export default TheNut;
