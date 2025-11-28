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
import { BookingLeadTime } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: BookingLeadTime[];
}

const BookingLeadTimeChart: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard
      title="Booking Lead Time"
      subtitle="Days between booking and performance"
      hoverEffect
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis dataKey="bucket" {...CHART_THEME.xAxis} interval={0} />
          <YAxis {...CHART_THEME.yAxis} />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.05)" }}
            content={<CustomChartTooltip type="number" />}
          />
          <Bar dataKey="tickets" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={THEME_COLORS.success}
                fillOpacity={0.8}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default BookingLeadTimeChart;
