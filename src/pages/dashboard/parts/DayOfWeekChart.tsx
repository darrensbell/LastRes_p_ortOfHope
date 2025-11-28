import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from "recharts";
import { SubtotalByDateEvent } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: SubtotalByDateEvent[];
}

const DayOfWeekChart: React.FC<Props> = ({ data }) => {
  const processedData = React.useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const totals = new Array(7).fill(0);
    const counts = new Array(7).fill(0);

    data.forEach((item) => {
      if (item.transaction_date) {
        const date = new Date(item.transaction_date);
        const dayIdx = date.getDay();
        totals[dayIdx] += Number(item.total_gross_value || 0);
        counts[dayIdx] += 1;
      }
    });

    const maxVal = Math.max(...totals);

    return days.map((day, index) => ({
      day,
      revenue: totals[index],
      avg: counts[index] > 0 ? totals[index] / counts[index] : 0,
      opacity: maxVal > 0 ? 0.3 + (totals[index] / maxVal) * 0.7 : 1,
    }));
  }, [data]);

  return (
    <ChartCard
      title="Revenue by Day of Week"
      subtitle="Heatmap of sales performance"
      hoverEffect
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={processedData}
          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis dataKey="day" {...CHART_THEME.xAxis} />
          <YAxis
            tickFormatter={(val) => `£${val / 1000}k`}
            {...CHART_THEME.yAxis}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.05)" }}
            content={<CustomChartTooltip type="currency" />}
          />
          <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
            {processedData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={THEME_COLORS.primary}
                fillOpacity={entry.opacity}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default DayOfWeekChart;
