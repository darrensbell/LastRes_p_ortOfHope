import React from "react";
import { Gauge } from "lucide-react";
import { SalesVelocityMetric } from "../../../types";
import { formatNumber } from "../../../utils/currency";
import GlassCard from "../../../components/UI/GlassCard";
import { THEME_COLORS } from "../../../utils/theme";

interface Props {
  data: SalesVelocityMetric;
}

const SalesVelocityGauge: React.FC<Props> = ({ data }) => {
  const percentage = Math.min(data.velocityPercent, 200); // Cap visual at 200%
  const rotation = (percentage / 200) * 180 - 90; // -90deg to 90deg

  const isPositive = data.velocityPercent >= 100;
  const gaugeColor = isPositive ? THEME_COLORS.success : THEME_COLORS.warning;

  return (
    <GlassCard className="h-full flex flex-col p-6">
      <h3 className="font-bold text-slate-100 mb-1 text-lg">Sales Velocity</h3>
      <p className="text-sm text-slate-400 mb-6">Today vs 30-Day Average</p>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        {/* Gauge Arc Background */}
        <div className="relative w-64 h-32 overflow-hidden">
          <svg
            viewBox="0 0 100 50"
            className="w-full h-full absolute top-0 left-0"
          >
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke="#1e293b"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke={gaugeColor}
              strokeWidth="8"
              strokeDasharray="126"
              strokeDashoffset={126 - 126 * (percentage / 200)}
              className="transition-all duration-1000 ease-out"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="text-center -mt-8 relative z-10">
          <div className="text-4xl font-black text-white">
            {data.velocityPercent}%
          </div>
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
            of Normal Pace
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-white/5 grid grid-cols-2 gap-4 text-center">
        <div>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
            Today
          </p>
          <p className="text-xl font-bold text-white mt-1">
            {formatNumber(data.todaySold)}
          </p>
          <p className="text-xs text-slate-500">Tickets</p>
        </div>
        <div>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
            30-Day Avg
          </p>
          <p className="text-xl font-bold text-slate-300 mt-1">
            {formatNumber(data.avgDailySold)}
          </p>
          <p className="text-xs text-slate-500">Tickets / Day</p>
        </div>
      </div>
    </GlassCard>
  );
};

export default SalesVelocityGauge;
