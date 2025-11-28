import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import * as RRD from "react-router-dom";
import { EventSummary } from "../../../types";
import ChartCard from "../../../components/Cards/ChartCard";
import { THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

// Fix for environment where react-router-dom types are missing or mismatched
const { useNavigate } = RRD as any;

interface Props {
  data: EventSummary[];
}

const TopEventsChart: React.FC<Props> = React.memo(({ data }) => {
  const navigate = useNavigate();
  const top5 = data.slice(0, 5);

  const handleBarClick = (entry: any) => {
    if (entry && entry.event_name) {
      const encodedName = encodeURIComponent(entry.event_name);
      navigate(`/event/${encodedName}`);
    }
  };

  return (
    <ChartCard title="Top 5 Events" headerColor="bg-emerald-500">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={top5}
          margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
        >
          <XAxis type="number" hide />
          <YAxis
            dataKey="event_name"
            type="category"
            width={150}
            tick={{
              fill: "#cbd5e1",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
            }}
            axisLine={false}
            tickLine={false}
            onClick={(e) => {
              if (e && (e as any).value) {
                navigate(`/event/${encodeURIComponent((e as any).value)}`);
              }
            }}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.05)" }}
            content={
              <CustomChartTooltip
                type="currency"
                title="Event Revenue"
                hideLabel
              />
            }
          />
          <Bar
            dataKey="total_gross_value"
            name="Revenue"
            radius={[0, 4, 4, 0]}
            barSize={24}
            onClick={handleBarClick}
            className="cursor-pointer"
            animationDuration={1500}
            animationEasing="ease-out"
          >
            {top5.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                // FIX-007: Semantic Emerald Scale
                fill={
                  THEME_COLORS.scales.emerald[
                    index % THEME_COLORS.scales.emerald.length
                  ]
                }
                className="hover:opacity-80 transition-opacity cursor-pointer"
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-[10px] text-center text-slate-500 mt-4">
        Click a bar to view event details
      </p>
    </ChartCard>
  );
});

export default TopEventsChart;
