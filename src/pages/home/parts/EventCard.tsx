import React, { useMemo, useRef, useState } from "react";
import {
  EventSummary,
  ShowDefinition,
  SubtotalByDateEvent,
} from "../../../types";
import GlassCard from "../../../components/UI/GlassCard";
import { formatCurrency, formatNumber } from "../../../utils/currency";
import * as RRD from "react-router-dom";
import { Pin, TrendingUp, AlertTriangle, Printer } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { THEME_COLORS } from "../../../utils/theme";
import { usePrint } from "../../../hooks/usePrint";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

// Fix for environment where react-router-dom types are missing or mismatched
const { Link } = RRD as any;

interface Props {
  summary: EventSummary;
  showDef?: ShowDefinition;
  trendData: SubtotalByDateEvent[];
  onPin: () => void;
}

const EventCard: React.FC<Props> = ({ summary, showDef, trendData, onPin }) => {
  const { handlePrint } = usePrint(`QuickReport_${summary.event_name}`);

  // FIX-017: Spotlight Refs
  const divRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
  };

  const isPinned = showDef?.is_favorite;
  const targetRevenue = showDef?.revenue_target || 0;
  const actualRevenue = Number(summary.total_gross_value || 0);
  const percentToTarget =
    targetRevenue > 0 ? (actualRevenue / targetRevenue) * 100 : 0;

  const compRatio =
    Number(summary.total_comp_tickets || 0) /
    (Number(summary.total_tickets_sold || 0) +
      Number(summary.total_comp_tickets || 1));
  const isHighComps = compRatio > 0.15;

  // Process data for Chart: Handle empty or single data points to ensure visual rendering
  const chartData = useMemo(() => {
    if (!trendData || trendData.length === 0) {
      return [
        { total_gross_value: 0, transaction_date: "No Data" },
        { total_gross_value: 0, transaction_date: "No Data" },
      ];
    }
    if (trendData.length === 1) {
      return [trendData[0], trendData[0]];
    }
    return trendData;
  }, [trendData]);

  const hasActivity = trendData && trendData.length > 0;

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative group ${isPinned ? "order-first" : ""} animate-in fade-in slide-in-from-bottom-4 duration-500`}
    >
      <GlassCard
        hoverEffect
        className="h-full flex flex-col p-0 overflow-hidden"
      >
        {/* FIX-017: Spotlight Overlay */}
        <div
          className="pointer-events-none absolute -inset-px transition-opacity duration-300 z-0"
          style={{
            opacity,
            background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(255,255,255,0.06), transparent 40%)`,
          }}
        />

        <div className="p-5 flex-1 relative z-10">
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <Link
                to={`/event/${encodeURIComponent(summary.event_name || "")}`}
              >
                <h3
                  className="text-lg font-bold text-white hover:text-indigo-400 transition-colors line-clamp-1"
                  title={summary.event_name || ""}
                >
                  {summary.event_name}
                </h3>
              </Link>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-slate-500 font-medium">
                  {showDef?.venue_name || "Venue TBC"}
                </span>
                {isHighComps && (
                  <span
                    className="flex items-center gap-1 text-[10px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded"
                    title="High Comp Ratio (>15%)"
                  >
                    <AlertTriangle className="w-3 h-3" /> Check Comps
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                onPin();
              }}
              className={`p-1.5 rounded-lg transition-colors ${isPinned ? "text-indigo-400" : "text-slate-600 hover:text-slate-400"}`}
              title={isPinned ? "Unpin Event" : "Pin Event to Top"}
            >
              <Pin className={`w-4 h-4 ${isPinned ? "fill-indigo-400" : ""}`} />
            </button>
          </div>

          {/* Sparkline */}
          <div className="h-16 mb-4 -mx-2 opacity-80 group-hover:opacity-100 transition-opacity">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient
                    id={`grad-${summary.event_name}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={
                        hasActivity ? THEME_COLORS.primary : THEME_COLORS.slate
                      }
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor={
                        hasActivity ? THEME_COLORS.primary : THEME_COLORS.slate
                      }
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <XAxis dataKey="transaction_date" hide />
                <Tooltip
                  content={<CustomChartTooltip type="currency" />}
                  cursor={{ stroke: "rgba(255,255,255,0.2)", strokeWidth: 1 }}
                />
                <Area
                  type="monotone"
                  dataKey="total_gross_value"
                  name="Daily Revenue"
                  stroke={
                    hasActivity ? THEME_COLORS.primary : THEME_COLORS.slate
                  }
                  strokeWidth={2}
                  fill={`url(#grad-${summary.event_name})`}
                  fillOpacity={hasActivity ? 1 : 0.1}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                Total Gross
              </p>
              <p className="text-xl font-black text-white tabular-nums">
                {formatCurrency(actualRevenue)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                Tickets
              </p>
              <p className="text-xl font-black text-white tabular-nums">
                {formatNumber(summary.total_tickets_sold)}
              </p>
            </div>
          </div>

          {/* Target Progress */}
          {targetRevenue > 0 && (
            <div className="mb-2">
              <div className="flex justify-between text-[10px] mb-1">
                <span className="text-slate-400">
                  Budget: {formatCurrency(targetRevenue)}
                </span>
                <span
                  className={`font-bold tabular-nums ${percentToTarget >= 100 ? "text-emerald-400" : "text-indigo-400"}`}
                >
                  {Math.round(percentToTarget)}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${percentToTarget >= 100 ? "bg-emerald-500" : "bg-indigo-500"}`}
                  style={{ width: `${Math.min(percentToTarget, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="bg-slate-900/40 border-t border-white/5 p-3 flex justify-between items-center relative z-20">
          <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
            <TrendingUp
              className={`w-3 h-3 ${!hasActivity ? "opacity-50" : ""}`}
            />
            {hasActivity ? "Live Data" : "No Activity"}
          </span>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-md transition-colors"
              title="Quick Print"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default EventCard;
