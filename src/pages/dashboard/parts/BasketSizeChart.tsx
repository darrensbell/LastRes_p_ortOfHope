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
import { BasketSizeMetric } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: BasketSizeMetric[];
}

const BasketSizeChart: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard
      title="Basket Size"
      subtitle="Tickets per transaction"
      hoverEffect
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis dataKey="size" {...CHART_THEME.xAxis} />
          <YAxis {...CHART_THEME.yAxis} />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.05)" }}
            content={<CustomChartTooltip title="Transactions" type="number" />}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={THEME_COLORS.secondary}
                fillOpacity={0.8}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default BasketSizeChart;
