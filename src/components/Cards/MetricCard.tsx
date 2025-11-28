import React from "react";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import GlassCard from "../UI/GlassCard";
import AnimatedCounter from "../UI/AnimatedCounter";
import { formatCurrency, formatNumber } from "../../utils/currency";

interface MetricCardProps {
  title: string;
  value: string | number;
  subValue?: string | React.ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon: LucideIcon;
  colorClass: string;
  status?: "good" | "bad" | "neutral";
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subValue,
  trend,
  trendValue,
  icon: Icon,
  colorClass,
  status = "neutral",
}) => {
  const getTrendColor = () => {
    if (trend === "up") return "text-emerald-400";
    if (trend === "down") return "text-rose-400";
    return "text-slate-500";
  };

  const getTrendIcon = () => {
    if (trend === "up") return TrendingUp;
    if (trend === "down") return TrendingDown;
    return Minus;
  };

  const TrendIcon = getTrendIcon();

  const isCurrency = typeof value === "string" && value.includes("£");
  const numericValue =
    typeof value === "number"
      ? value
      : parseFloat(value.toString().replace(/[^0-9.-]+/g, ""));

  return (
    <GlassCard
      hoverEffect
      status={status}
      className="flex flex-col justify-between h-full p-6"
    >
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
            {title}
          </p>
          <div className="text-slate-600 opacity-50">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <h3 className="text-3xl lg:text-4xl font-black text-slate-100 tracking-tight mb-1 font-sans">
          {isNaN(numericValue) ? (
            value
          ) : (
            <AnimatedCounter
              value={numericValue}
              formatter={isCurrency ? formatCurrency : formatNumber}
            />
          )}
        </h3>
      </div>

      <div className="relative z-10 flex items-end justify-between mt-auto pt-4 border-t border-slate-800/50">
        <div className="text-xs text-slate-500 w-full font-bold uppercase tracking-wider font-mono">
          {subValue && <div>{subValue}</div>}
        </div>

        {trend && trendValue && (
          <div
            className={`flex items-center gap-1.5 text-[10px] font-bold ${getTrendColor()} bg-slate-900/50 px-2 py-1 rounded-sm border border-white/5`}
          >
            <TrendIcon className="w-3 h-3" />
            <span className="font-mono">{trendValue}</span>
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default MetricCard;
