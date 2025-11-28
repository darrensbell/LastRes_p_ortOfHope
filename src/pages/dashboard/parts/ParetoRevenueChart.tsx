import React from "react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { ParetoMetric } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import {
  CHART_THEME,
  THEME_COLORS,
  getColorForString,
} from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: ParetoMetric[];
}

const ParetoRevenueChart: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard
      title="Revenue Concentration"
      subtitle="Cumulative contribution by Event"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            dataKey="eventName"
            scale="band"
            {...CHART_THEME.xAxis}
            label={{
              value: "Events (Sorted by Revenue)",
              position: "bottom",
              fontSize: 11,
              dy: 10,
              fill: "#64748b",
            }}
          />
          <YAxis unit="%" domain={[0, 100]} {...CHART_THEME.yAxis} />
          <Tooltip
            content={<CustomChartTooltip type="number" title="Contribution" />}
            cursor={{ fill: "rgba(255,255,255,0.05)" }}
          />
          <Legend
            verticalAlign="top"
            height={36}
            wrapperStyle={{ color: "#94a3b8" }}
          />
          <Bar dataKey="cumulativeRevenuePercent" barSize={20} name="Revenue %">
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getColorForString(entry.eventName)}
              />
            ))}
          </Bar>
          <Line
            type="monotone"
            dataKey="cumulativeRevenuePercent"
            stroke={THEME_COLORS.danger}
            strokeWidth={2}
            dot={{ r: 3, fill: THEME_COLORS.danger }}
            name="Concentration Curve"
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="text-center mt-2 text-xs text-slate-500">
        Top {data.length} events shown
      </div>
    </ChartCard>
  );
};

export default ParetoRevenueChart;
