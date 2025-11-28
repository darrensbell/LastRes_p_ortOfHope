import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { HourlySalesMetric } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: HourlySalesMetric[];
}

const HourlySalesChart: React.FC<Props> = ({ data }) => {
  const formatHour = (hour: number) => {
    return `${hour.toString().padStart(2, "0")}:00`;
  };

  return (
    <ChartCard
      title="Sales Heatmap (Hourly)"
      subtitle="When do customers transact?"
      hoverEffect
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorHourly" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.warning}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.warning}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            dataKey="hour"
            tickFormatter={formatHour}
            interval={3}
            {...CHART_THEME.xAxis}
          />
          <YAxis hide />
          <Tooltip
            content={<CustomChartTooltip title="Hourly Volume" type="number" />}
          />
          <Area
            type="monotone"
            dataKey="tickets"
            stroke={THEME_COLORS.warning}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorHourly)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default HourlySalesChart;
