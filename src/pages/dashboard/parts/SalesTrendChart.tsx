import React from "react";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";
import { SubtotalByDateEvent } from "../../../types";
import { formatShortDate } from "../../../utils/dateUtils";
import ChartCard from "../../../components/Cards/ChartCard";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";
import CustomChartTooltip from "../../../components/Tooltips/CustomChartTooltip";

interface Props {
  data: SubtotalByDateEvent[];
}

const SalesTrendChart: React.FC<Props> = React.memo(({ data }) => {
  const aggregated = React.useMemo(() => {
    const map = new Map<string, { revenue: number; tickets: number }>();
    let totalRev = 0;

    data.forEach((d) => {
      if (d.transaction_date && d.total_gross_value) {
        const current = map.get(d.transaction_date) || {
          revenue: 0,
          tickets: 0,
        };
        const rev = Number(d.total_gross_value);
        map.set(d.transaction_date, {
          revenue: current.revenue + rev,
          tickets: current.tickets + Number(d.total_tickets_sold || 0),
        });
        totalRev += rev;
      }
    });

    const count = map.size || 1;
    const avgRevenue = totalRev / count;

    return {
      chartData: Array.from(map.entries())
        .map(([date, val]) => ({
          date,
          value: val.revenue,
          tickets: val.tickets,
          atp: val.tickets > 0 ? Math.round(val.revenue / val.tickets) : 0,
        }))
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        ),
      avgRevenue,
    };
  }, [data]);

  return (
    <ChartCard
      title="Revenue & ATP Trend"
      headerColor="bg-indigo-500"
      hoverEffect={true}
    >
      <ResponsiveContainer width="100%" height="100%">
        {/* SyncId for dashboard coordination */}
        <ComposedChart
          data={aggregated.chartData}
          margin={{ top: 10, right: 15, left: 0, bottom: 0 }}
          syncId="dashboard-sync"
        >
          {/* Vertical Gradients */}
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.primary}
                stopOpacity={0.4}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.primary}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            dataKey="date"
            tickFormatter={(val) => formatShortDate(val)}
            {...CHART_THEME.xAxis}
            dy={10}
          />
          <YAxis
            yAxisId="left"
            tickFormatter={(val) => `£${val / 1000}k`}
            {...CHART_THEME.yAxis}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tickFormatter={(val) => `£${val}`}
            {...CHART_THEME.yAxis}
            tick={{ ...CHART_THEME.yAxis.tick, fill: THEME_COLORS.warning }}
          />
          <Tooltip
            content={<CustomChartTooltip />}
            cursor={{
              stroke: "#6366f1",
              strokeWidth: 1,
              strokeDasharray: "4 4",
            }}
          />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            wrapperStyle={{ fontSize: "11px", fontFamily: "JetBrains Mono" }}
          />

          {/* Reference Line for Average */}
          <ReferenceLine
            y={aggregated.avgRevenue}
            yAxisId="left"
            stroke="#334155"
            strokeDasharray="3 3"
            label={{
              position: "insideBottomRight",
              value: "AVG",
              fill: "#64748B",
              fontSize: 10,
            }}
          />

          <Area
            yAxisId="left"
            type="monotone"
            dataKey="value"
            name="Revenue"
            stroke={THEME_COLORS.primary}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorValue)"
            animationDuration={1500}
            animationEasing="ease-out"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="atp"
            name="Avg Ticket Price"
            stroke={THEME_COLORS.warning}
            strokeWidth={2}
            dot={false}
            animationDuration={1500}
            animationEasing="ease-out"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});

export default SalesTrendChart;
