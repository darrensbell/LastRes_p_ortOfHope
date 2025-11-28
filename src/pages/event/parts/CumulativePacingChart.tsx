import React, { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LabelList,
} from "recharts";
import { CumulativeMetric } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import {
  CHART_THEME,
  THEME_COLORS,
  getColorForString,
} from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  // Legacy prop for backward compat
  data: CumulativeMetric[];
  // New stacked data
  stackedData?: { data: any[]; bands: string[] };
}

// Define the desired visual order (Top to Bottom).
// Recharts renders index 0 at bottom.
// So we want Band E at bottom (Render first), Premium 1 at top (Render last).
const PREFERRED_ORDER = [
  "Premium 1", // Top of Stack (Render last)
  "Premium 2",
  "Band A",
  "Band B",
  "Band C",
  "Band D",
  "Band E", // Bottom of Stack (Render first)
];

const renderCustomLabel = (props: any) => {
  const { x, y, width, value, index, data, name } = props;

  // Only render label on the last data point
  if (index !== data.length - 1) return null;

  // If value is small (low revenue for this band), don't clutter
  if (!value || value < 100) return null;

  return (
    <text
      x={x}
      y={y}
      dy={-5}
      dx={5}
      fill="#ffffff"
      fontSize={10}
      fontWeight="bold"
      textAnchor="start"
      style={{ textShadow: "0px 1px 3px rgba(0,0,0,0.8)" }}
    >
      {name}
    </text>
  );
};

const CumulativePacingChart: React.FC<Props> = ({ data, stackedData }) => {
  const sortedBands = useMemo(() => {
    if (!stackedData || !stackedData.bands) return [];

    // We want 'Premium 1' at the top of the stack.
    // In SVG, later elements are on top.
    // So 'Premium 1' needs to be the LAST item in this array.

    // Weight Logic: Higher Score = Render Later = Top of Stack
    const weightMap: Record<string, number> = {};
    const len = PREFERRED_ORDER.length;

    PREFERRED_ORDER.forEach((name, index) => {
      // Index 0 (Premium 1) -> Score 7 (Highest)
      // Index 6 (Band E) -> Score 1 (Lowest)
      weightMap[name.toLowerCase()] = (len - index) * 10;
    });

    return [...stackedData.bands].sort((a, b) => {
      const weightA = weightMap[a.toLowerCase()] || -1;
      const weightB = weightMap[b.toLowerCase()] || -1;

      // Sort Ascending (Lowest Weight First -> Bottom)
      if (weightA !== weightB) {
        return weightA - weightB;
      }
      return a.localeCompare(b);
    });
  }, [stackedData]);

  // Reverse the legend so the top of the list (Premium 1) matches the top of the visual stack
  const renderLegend = (props: any) => {
    const { payload } = props;
    // Payload comes in render order (Bottom to Top)
    // We want Top to Bottom for the Legend
    const reversedPayload = payload ? [...payload].reverse() : [];

    return (
      <ul className="flex flex-wrap justify-center gap-4 text-xs text-slate-400 mt-4">
        {reversedPayload.map((entry: any, index: number) => (
          <li key={`item-${index}`} className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.value}
          </li>
        ))}
      </ul>
    );
  };

  if (stackedData && stackedData.data.length > 0) {
    return (
      <ChartCard
        title="Revenue Pacing"
        subtitle="Cumulative Growth by Price Band"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={stackedData.data}
            margin={{ top: 10, right: 80, left: 0, bottom: 0 }}
          >
            <CartesianGrid {...CHART_THEME.cartesianGrid} />
            <XAxis
              dataKey="date"
              tickFormatter={(val) =>
                new Date(val).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })
              }
              {...CHART_THEME.xAxis}
            />
            <YAxis
              tickFormatter={(val) => `£${val / 1000}k`}
              {...CHART_THEME.yAxis}
            />
            <Tooltip
              content={<CustomChartTooltip type="currency" />}
              cursor={{
                stroke: "rgba(255,255,255,0.1)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
            />
            <Legend content={renderLegend} />

            {sortedBands.map((band, idx) => (
              <Area
                key={band}
                type="monotone"
                dataKey={band}
                stackId="1"
                stroke="none"
                fill={getColorForString(band)}
                fillOpacity={0.85}
                animationDuration={1000}
              >
                <LabelList
                  dataKey={band}
                  content={(props) =>
                    renderCustomLabel({
                      ...props,
                      name: band,
                      data: stackedData.data,
                    })
                  }
                />
              </Area>
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
    );
  }

  // Fallback
  return (
    <ChartCard title="Revenue Pacing" subtitle="Total Revenue Growth">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.accent}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.accent}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            dataKey="date"
            tickFormatter={(val) =>
              new Date(val).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })
            }
            {...CHART_THEME.xAxis}
          />
          <YAxis
            tickFormatter={(val) => `£${val / 1000}k`}
            {...CHART_THEME.yAxis}
          />
          <Tooltip
            content={<CustomChartTooltip type="currency" />}
            cursor={{
              stroke: "rgba(255,255,255,0.1)",
              strokeWidth: 1,
              strokeDasharray: "4 4",
            }}
          />
          <Area
            type="monotone"
            dataKey="cumulativeRevenue"
            name="Total Revenue"
            stroke={THEME_COLORS.accent}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorCumulative)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default CumulativePacingChart;
