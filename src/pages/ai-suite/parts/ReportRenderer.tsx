import React from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";
import { formatCurrency, formatNumber } from "../../../utils/currency";
import { ReportPayload } from "../../../services/analytics/fetchReportData";
import { CHART_THEME, THEME_COLORS } from "../../../utils/theme";

interface Props {
  data: ReportPayload;
}

const ReportRenderer: React.FC<Props> = ({ data }) => {
  const { chartType, chartData, columns } = data;
  const PALETTE = THEME_COLORS.chartPalette;

  if (chartType === "TABLE") {
    return (
      <div className="overflow-x-auto border border-white/10 rounded-lg">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider text-xs">
            <tr>
              {columns?.map((col, i) => (
                <th key={i} className="px-4 py-3">
                  {col.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {chartData.map((row, idx) => (
              <tr key={idx} className="hover:bg-white/5 transition-colors">
                {columns?.map((col, cIdx) => (
                  <td
                    key={cIdx}
                    className="px-4 py-3 text-slate-300 font-medium"
                  >
                    {col === "revenue" || col === "atp"
                      ? formatCurrency(row[col])
                      : typeof row[col] === "number"
                        ? formatNumber(row[col])
                        : row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (chartType === "PIE") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={PALETTE[index % PALETTE.length]}
              />
            ))}
          </Pie>
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(val: number) => formatNumber(val)}
          />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === "SCATTER") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            type="number"
            dataKey="x"
            name="Occupancy"
            unit="%"
            {...CHART_THEME.xAxis}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="ATP"
            unit="£"
            {...CHART_THEME.yAxis}
          />
          <Tooltip {...CHART_THEME.tooltip} />
          <Scatter name="Events" data={chartData} fill="#8884d8">
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={PALETTE[index % PALETTE.length]}
                fillOpacity={0.8}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === "HEATMAP") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorHeat" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.warning}
                stopOpacity={0.6}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.warning}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <XAxis dataKey="hour" {...CHART_THEME.xAxis} />
          <YAxis hide />
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(val: number) => formatCurrency(val)}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={THEME_COLORS.warning}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorHeat)"
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === "LINE") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis dataKey="name" {...CHART_THEME.xAxis} interval={0} />
          <YAxis
            tickFormatter={(val) =>
              typeof val === "number" && val > 1000
                ? `${val / 1000}k`
                : `${val}`
            }
            {...CHART_THEME.yAxis}
          />
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(val: number) =>
              typeof val === "number" && val > 1000 ? formatCurrency(val) : val
            }
          />
          <Legend />
          <Line
            type="monotone"
            dataKey={chartData[0]?.revenue !== undefined ? "revenue" : "value"}
            stroke={THEME_COLORS.primary}
            strokeWidth={3}
            name="Metric Value"
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // Default: BAR
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid {...CHART_THEME.cartesianGrid} />
        <XAxis dataKey="name" {...CHART_THEME.xAxis} interval={0} />
        <YAxis
          tickFormatter={(val) =>
            typeof val === "number" && val > 1000 ? `${val / 1000}k` : `${val}`
          }
          {...CHART_THEME.yAxis}
        />
        <Tooltip
          {...CHART_THEME.tooltip}
          formatter={(val: number) =>
            typeof val === "number" && val > 1000 ? formatCurrency(val) : val
          }
        />
        <Legend />
        <Bar
          dataKey={chartData[0]?.revenue !== undefined ? "revenue" : "value"}
          fill={THEME_COLORS.primary}
          radius={[4, 4, 0, 0]}
          name="Metric Value"
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ReportRenderer;
