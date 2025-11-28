import { ReportPayload, AnalyticsData } from "../types";

export const getAudienceReport = (
  code: string,
  { channels, hourlyStats, leadTimeStats, basketStats }: AnalyticsData,
): ReportPayload => {
  switch (code) {
    case "AUD-CHAN": {
      // Use optimized View data
      const tableData = channels
        .map((ch) => {
          const rev = Number(ch.total_revenue);
          const tix = Number(ch.total_tickets);
          return {
            channel: ch.channel_name,
            revenue: rev,
            tickets: tix,
            atp: tix > 0 ? Math.round(rev / tix) : 0,
          };
        })
        .sort((a, b) => b.atp - a.atp);

      return {
        code,
        metricMain: `£${tableData[0]?.atp || 0}`,
        metricLabel: "Highest Channel ATP",
        summary:
          "Yield performance matrix identifying high-value sales channels (Source: Server View).",
        chartType: "TABLE",
        chartData: tableData,
        columns: ["channel", "tickets", "revenue", "atp"],
      };
    }

    case "AUD-LATE": {
      // Replaced raw sales loop with view_lead_time_stats aggregation
      let lateTix = 0;
      let advanceTix = 0;

      leadTimeStats.forEach((row) => {
        const days = Number(row.days_in_advance);
        const qty = Number(row.ticket_count);

        if (days <= 2) {
          lateTix += qty;
        } else {
          advanceTix += qty;
        }
      });

      const total = lateTix + advanceTix;
      const pct = total > 0 ? Math.round((lateTix / total) * 100) : 0;

      return {
        code,
        metricMain: `${pct}%`,
        metricLabel: "Late Demand Ratio (<48h)",
        summary:
          "Proportion of ticket volume secured within 48 hours of curtain time (Source: Lead Time View).",
        chartType: "PIE",
        chartData: [
          { name: "Late (<48h)", value: lateTix },
          { name: "Advance", value: advanceTix },
        ],
      };
    }

    case "AUD-PEAK": {
      // Use optimized View data
      const chartData = hourlyStats.map((h) => ({
        hour: `${h.hour_of_day}:00`,
        value: Number(h.total_revenue),
      }));

      let maxH = "";
      let maxV = 0;
      chartData.forEach((c) => {
        if (c.value > maxV) {
          maxV = c.value;
          maxH = c.hour;
        }
      });

      return {
        code,
        metricMain: maxH,
        metricLabel: "Peak Transaction Hour",
        summary:
          "Hourly sales volume heatmap showing customer purchasing habits (Source: Server View).",
        chartType: "HEATMAP",
        chartData,
      };
    }

    case "AUD-SOLO": {
      // Replaced raw sales loop with view_basket_size_stats
      let soloTix = 0;
      let groupTix = 0;

      basketStats.forEach((row) => {
        const bucket = row.size_bucket; // "1 Ticket", "2 Tickets" etc
        const count = Number(row.basket_count); // This is transaction count

        if (bucket === "1 Ticket") {
          soloTix += count;
        } else {
          groupTix += count;
        }
      });

      const totalTrans = soloTix + groupTix;
      const soloPct =
        totalTrans > 0 ? Math.round((soloTix / totalTrans) * 100) : 0;

      return {
        code,
        metricMain: `${soloPct}%`,
        metricLabel: "Single Ticket Ratio",
        summary:
          "Percentage of transactions containing exactly 1 ticket vs groups (Source: Basket View).",
        chartType: "PIE",
        chartData: [
          { name: "Single Tickets", value: soloTix },
          { name: "Group Bookings", value: groupTix },
        ],
      };
    }

    default:
      throw new Error(`Audience report code ${code} not implemented.`);
  }
};
