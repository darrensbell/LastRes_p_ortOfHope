import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ChannelData } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import { THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: ChannelData[];
}

const SalesChannelChart: React.FC<Props> = ({ data }) => {
  const COLORS = THEME_COLORS.chartPalette;

  return (
    <ChartCard
      title="Sales by Channel"
      subtitle="Distribution of ticket sources"
      height={300}
      hoverEffect
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data as any[]}
            cx="50%"
            cy="40%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomChartTooltip type="number" />} />
          <Legend
            verticalAlign="bottom"
            height={80}
            iconType="circle"
            wrapperStyle={{
              fontSize: "11px",
              paddingTop: "20px",
              width: "100%",
              lineHeight: "16px",
              color: "#94a3b8",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default SalesChannelChart;
