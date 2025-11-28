import React from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { YieldScatterPoint } from "../../../types";
import { formatCurrency } from "../../../utils/currency";
import ChartCard from "../../../components/Cards/ChartCard";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";

interface Props {
  data: YieldScatterPoint[];
}

const EventYieldScatter: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard
      title="Event Yield Matrix"
      subtitle="Occupancy % vs Average Ticket Price"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            type="number"
            dataKey="occupancy"
            name="Occupancy"
            unit="%"
            domain={[0, 100]}
            {...CHART_THEME.xAxis}
            label={{
              value: "Occupancy %",
              position: "bottom",
              offset: 0,
              fill: "#64748b",
              fontSize: 12,
            }}
          />
          <YAxis
            type="number"
            dataKey="atp"
            name="ATP"
            unit="£"
            {...CHART_THEME.yAxis}
            label={{
              value: "Avg Price (£)",
              angle: -90,
              position: "insideLeft",
              fill: "#64748b",
              fontSize: 12,
            }}
          />
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(value: any, name: any, props: any) => {
              if (name === "Occupancy") return [`${value}%`, name];
              if (name === "ATP") return [formatCurrency(value), name];
              return [value, name];
            }}
            labelFormatter={() => ""}
          />
          <Scatter name="Events" data={data} fill={THEME_COLORS.pink}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fillOpacity={0.7} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default EventYieldScatter;
