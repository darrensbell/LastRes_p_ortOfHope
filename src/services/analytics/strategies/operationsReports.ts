import { ReportPayload, AnalyticsData } from "../types";

export const getOperationsReport = (
  code: string,
  { showTimeStats, dailyStats }: AnalyticsData,
): ReportPayload => {
  switch (code) {
    case "OPS-SPLIT": {
      // Uses Optimized View: view_show_time_stats
      const split: any = {
        Matinee: { rev: 0, tix: 0 },
        Evening: { rev: 0, tix: 0 },
      };

      showTimeStats.forEach((row) => {
        const time = row.show_time;
        if (time === "Matinee" || time === "Evening") {
          split[time].rev += Number(row.total_revenue);
          split[time].tix += Number(row.total_tickets);
        }
      });

      const chartData = Object.keys(split).map((k) => ({
        name: k,
        revenue: split[k].rev,
        atp: split[k].tix > 0 ? Math.round(split[k].rev / split[k].tix) : 0,
      }));

      const evRev = split["Evening"].rev;
      const matRev = split["Matinee"].rev;
      const ratio = matRev > 0 ? (evRev / matRev).toFixed(1) : "N/A";

      return {
        code,
        metricMain: `${ratio}x`,
        metricLabel: "Evening vs Matinee Rev Multiplier",
        summary:
          "Performance delta between Matinee and Evening slots (Source: Server View).",
        chartType: "BAR",
        chartData,
      };
    }

    case "OPS-TURN": {
      // Replaced raw sales aggregation with view_daily_sales_stats
      // Daily stats are ordered desc (newest first)
      const recent = dailyStats.slice(0, 14).reverse();

      const chartData = recent.map((d) => ({
        name: new Date(d.transaction_date).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        }),
        value: Number(d.daily_tickets),
      }));

      const lastVal = chartData[chartData.length - 1]?.value || 0;

      return {
        code,
        metricMain: `${lastVal}`,
        metricLabel: "Daily Inventory Turn (Tix)",
        summary:
          "Rate of inventory depletion per day over the last 14 days (Source: Daily Stats View).",
        chartType: "LINE",
        chartData,
      };
    }

    case "OPS-PACE": {
      // Replaced raw sales loop with view_daily_sales_stats
      const today = new Date();
      const lastWkStart = new Date(today);
      lastWkStart.setDate(today.getDate() - 7);
      const twoWkStart = new Date(today);
      twoWkStart.setDate(today.getDate() - 14);

      const d1 = lastWkStart.toISOString().split("T")[0];
      const d2 = twoWkStart.toISOString().split("T")[0];

      let thisWkSum = 0;
      let lastWkSum = 0;

      // dailyStats contains date strings YYYY-MM-DD
      dailyStats.forEach((d) => {
        const date = d.transaction_date;
        const rev = Number(d.daily_revenue || 0);

        if (date >= d1) {
          thisWkSum += rev;
        } else if (date >= d2 && date < d1) {
          lastWkSum += rev;
        }
      });

      const chartData = [
        { name: "Last Week", value: lastWkSum },
        { name: "This Week", value: thisWkSum },
      ];

      const diff = thisWkSum - lastWkSum;
      const sign = diff >= 0 ? "+" : "";

      return {
        code,
        metricMain: `${sign}£${Math.round(diff)}`,
        metricLabel: "WoW Revenue Pace",
        summary:
          "Revenue momentum comparison against the previous 7-day period (Source: Daily Stats View).",
        chartType: "BAR",
        chartData,
      };
    }

    default:
      throw new Error(`Operations report code ${code} not implemented.`);
  }
};
