import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { WeeklyPacingMetric } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: WeeklyPacingMetric[];
}

const WeeklyPacingChart: React.FC<Props> = ({ data }) => {
  // Transform data for Log Scale: Map 0 or negative values to 10 (visual floor) to prevent log errors
  const chartData = useMemo(() => {
    return data.map((d) => ({
      ...d,
      currentWeekCumulative:
        d.currentWeekCumulative !== null
          ? Math.max(10, d.currentWeekCumulative)
          : null,
      previousWeekCumulative:
        d.previousWeekCumulative !== null
          ? Math.max(10, d.previousWeekCumulative)
          : null,
      twoWeeksAgoCumulative:
        d.twoWeeksAgoCumulative !== null
          ? Math.max(10, d.twoWeeksAgoCumulative)
          : null,
    }));
  }, [data]);

  // Calculate dynamic max value across all lines to set a tight ceiling
  const domainMax = useMemo(() => {
    let max = 0;
    chartData.forEach((d) => {
      if (d.currentWeekCumulative) max = Math.max(max, d.currentWeekCumulative);
      if (d.previousWeekCumulative)
        max = Math.max(max, d.previousWeekCumulative);
      if (d.twoWeeksAgoCumulative) max = Math.max(max, d.twoWeeksAgoCumulative);
    });
    // Add 10% buffer, ensure minimum of 100 to avoid flat lines on low data
    return Math.max(100, max * 1.1);
  }, [chartData]);

  return (
    <ChartCard
      title="Weekly Pacing"
      subtitle="Cumulative Revenue: 3-Week Comparison (Log Scale)"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis dataKey="dayName" {...CHART_THEME.xAxis} />
          <YAxis
            scale="log"
            domain={[10, domainMax]}
            allowDataOverflow
            tickFormatter={(val) => {
              if (val <= 10) return "£0";
              if (val >= 1000) return `£${(val / 1000).toFixed(0)}k`;
              return `£${val}`;
            }}
            {...CHART_THEME.yAxis}
          />
          <Tooltip
            content={
              <CustomChartTooltip type="currency" title="Cumulative Revenue" />
            }
            cursor={{
              stroke: "rgba(255,255,255,0.1)",
              strokeWidth: 1,
              strokeDasharray: "4 4",
            }}
          />
          <Legend wrapperStyle={{ color: "#94a3b8" }} iconType="circle" />

          <Line
            type="monotone"
            dataKey="currentWeekCumulative"
            name="This Week"
            stroke={THEME_COLORS.primary}
            strokeWidth={3}
            dot={{ r: 4, fill: THEME_COLORS.primary }}
            activeDot={{ r: 6 }}
          />

          <Line
            type="monotone"
            dataKey="previousWeekCumulative"
            name="Last Week"
            stroke="#94a3b8"
            strokeWidth={2}
            dot={false}
          />

          <Line
            type="monotone"
            dataKey="twoWeeksAgoCumulative"
            name="2 Weeks Ago"
            stroke="#475569"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default WeeklyPacingChart;
