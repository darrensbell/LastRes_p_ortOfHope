import React, { useMemo } from "react";
import {
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
} from "recharts";
import { ForecastPoint } from "./types";
import { CHART_THEME, THEME_COLORS } from "../../utils/theme";
import GlassCard from "../../components/UI/GlassCard";
import { useChartData } from "./hooks/useChartData";
import ChartTooltip from "./components/ChartTooltip";

interface Props {
  data: ForecastPoint[];
  eventName: string;
}

const ForecastingChart: React.FC<Props> = ({ data }) => {
  const { granularity, setGranularity, safeData } = useChartData(data);
  const today = new Date().toISOString().split("T")[0];

  // Simulate Confidence Bands (DES-007)
  // Memoized to prevent chart from re-animating on every hover/render
  const dataWithConfidence = useMemo(() => {
    return safeData.map((pt) => ({
      ...pt,
      ai_upper: pt.plot_ai ? pt.plot_ai * 1.15 : null,
      ai_lower: pt.plot_ai ? pt.plot_ai * 0.85 : null,
    }));
  }, [safeData]);

  return (
    <GlassCard className="p-6" gradientBorder>
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold text-white">Revenue Forecast (£)</h3>
          <p className="text-sm text-slate-400">
            Log Scale • Actual vs. Required vs. Predicted
          </p>
        </div>

        <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700">
          {(["day", "week", "month"] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGranularity(g)}
              className={`px-3 py-1 text-xs font-bold rounded-md transition-all capitalize ${
                granularity === g
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 text-xs font-bold mb-4 justify-end opacity-80">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-emerald-500"></span> Actual
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-500"></span> Required
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-pink-500"></span> AI Forecast
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={dataWithConfidence}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              {...CHART_THEME.cartesianGrid}
              strokeDasharray="3 3"
              stroke="#334155"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(d) =>
                new Date(d).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })
              }
              {...CHART_THEME.xAxis}
              minTickGap={30}
            />
            <YAxis
              {...CHART_THEME.yAxis}
              scale="log"
              domain={[1, "auto"]}
              tickFormatter={(val) => {
                if (val === 1) return "£0";
                return `£${val >= 1000 ? (val / 1000).toFixed(0) + "k" : val}`;
              }}
              allowDataOverflow
            />
            {/* DES-010: Crosshairs cursor */}
            <Tooltip
              content={<ChartTooltip granularity={granularity} />}
              cursor={{
                stroke: "#6366f1",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
              isAnimationActive={false}
            />

            {granularity === "day" && (
              <ReferenceLine
                x={today}
                stroke="#94a3b8"
                strokeDasharray="3 3"
                label={{
                  value: "TODAY",
                  fill: "#94a3b8",
                  fontSize: 10,
                  position: "insideTopLeft",
                }}
              />
            )}

            {/* DES-007: Confidence Band (Simulated) */}
            <Area
              dataKey="ai_upper"
              stroke="none"
              fill={THEME_COLORS.pink}
              fillOpacity={0.1}
              connectNulls
              isAnimationActive={false}
            />

            {/* Actuals (Bar) */}
            <Bar
              dataKey="plot_actual"
              fill={THEME_COLORS.success}
              barSize={
                granularity === "day" ? 8 : granularity === "week" ? 20 : 40
              }
              radius={[2, 2, 0, 0]}
              opacity={0.9}
              animationDuration={800}
            />

            {/* Target Forecast */}
            <Line
              type="monotone"
              dataKey="plot_target"
              stroke={THEME_COLORS.warning}
              strokeWidth={2}
              strokeDasharray="4 2"
              dot={false}
              activeDot={{ r: 5 }}
              animationDuration={1000}
              connectNulls
            />

            {/* AI Forecast */}
            <Line
              type="monotone"
              dataKey="plot_ai"
              stroke={THEME_COLORS.pink}
              strokeWidth={2}
              strokeDasharray="2 2"
              dot={false}
              activeDot={{ r: 6 }}
              animationDuration={1500}
              connectNulls
            />

            {/* DES-012: Rule Violation Indicators (Red Dots for notes) */}
            {granularity === "day" &&
              dataWithConfidence.map((entry, index) =>
                entry.note && entry.date > today ? (
                  <ReferenceDot
                    key={`dot-${index}`}
                    x={entry.date}
                    y={entry.plot_target || entry.plot_ai}
                    r={3}
                    fill="#f43f5e"
                    stroke="none"
                  />
                ) : null,
              )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};

export default ForecastingChart;
