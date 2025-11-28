import React from "react";
import { SubtotalByDateEvent } from "../../../types";
import { formatCurrency, formatNumber } from "../../../utils/currency";
import ChartCard from "../../../components/Cards/ChartCard";

interface Props {
  data: SubtotalByDateEvent[];
  title?: string;
}

const LastWeekPerformanceTable: React.FC<Props> = ({
  data,
  title = "Last 7 Days Performance",
}) => {
  // Aggregate data by date
  const aggregated = React.useMemo(() => {
    const map = new Map<string, { revenue: number; tickets: number }>();

    // Sort descending first to find the latest date
    const sortedRaw = [...data].sort(
      (a, b) =>
        new Date(b.transaction_date || "").getTime() -
        new Date(a.transaction_date || "").getTime(),
    );

    // Filter to last 7 unique days present in data (not just last 7 calendar days)
    const uniqueDates = Array.from(
      new Set(sortedRaw.map((d) => d.transaction_date)),
    ).slice(0, 7);

    data.forEach((d) => {
      if (d.transaction_date && uniqueDates.includes(d.transaction_date)) {
        const curr = map.get(d.transaction_date) || { revenue: 0, tickets: 0 };
        map.set(d.transaction_date, {
          revenue: curr.revenue + Number(d.total_gross_value || 0),
          tickets: curr.tickets + Number(d.total_tickets_sold || 0),
        });
      }
    });

    return Array.from(map.entries())
      .map(([date, val]) => ({
        date,
        ...val,
        yield: val.tickets > 0 ? val.revenue / val.tickets : 0,
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data]);

  return (
    <ChartCard
      title={title}
      height="auto"
      subtitle="Daily totals for the last 7 active trading days"
    >
      <div className="overflow-x-auto w-full">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-800/30 text-slate-400 font-semibold text-xs border-b border-white/5">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3 text-right">Tickets</th>
              <th className="px-6 py-3 text-right">Revenue</th>
              <th className="px-6 py-3 text-right">Yield (ATP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {aggregated.map((row, idx) => (
              <tr
                key={row.date}
                className="hover:bg-white/5 transition-colors group"
              >
                <td className="px-6 py-3 font-medium text-slate-300 group-hover:text-white">
                  {new Date(row.date).toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
                </td>
                <td className="px-6 py-3 text-right text-slate-400 group-hover:text-slate-300">
                  {formatNumber(row.tickets)}
                </td>
                <td className="px-6 py-3 text-right font-medium text-emerald-400">
                  {formatCurrency(row.revenue)}
                </td>
                <td className="px-6 py-3 text-right text-slate-500 group-hover:text-slate-400">
                  {formatCurrency(row.yield)}
                </td>
              </tr>
            ))}
            {aggregated.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-slate-500 italic"
                >
                  No sales data found for this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
};

export default LastWeekPerformanceTable;
