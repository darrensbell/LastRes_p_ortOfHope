import { ReportPayload, AnalyticsData } from "../types";

export const getRevenueReport = (
  code: string,
  { summaries, priceBands, leadTimeStats, capacityStats }: AnalyticsData,
): ReportPayload => {
  switch (code) {
    case "REV-YIELD": {
      // Uses View: view_event_capacity_stats joined with event_summary
      const scatterData = summaries
        .map((s: any) => {
          const capStat = capacityStats.find(
            (c) => c.event_name === s.event_name,
          );

          const totalSold = Number(s.total_tickets_sold || 0);
          const totalRev = Number(s.total_gross_value || 0);
          const totalCap = Number(capStat?.total_event_capacity || 0);

          const atp = totalSold > 0 ? totalRev / totalSold : 0;

          // Accurate Occupancy Calculation from View Data
          // If no capacity data, fallback to safe 0
          const realOcc =
            totalCap > 0
              ? Math.min(100, Math.round((totalSold / totalCap) * 100))
              : 0;

          return {
            x: realOcc,
            y: Math.round(atp),
            z: totalRev, // Bubble size
            name: s.event_name,
          };
        })
        .filter((d: any) => d.z > 0);

      return {
        code,
        metricMain: `${Math.round(scatterData.reduce((acc: number, c: any) => acc + c.y, 0) / (scatterData.length || 1))}`,
        metricLabel: "Avg Yield Index (ATP)",
        summary:
          "Correlation analysis between Occupancy % and Average Ticket Price using verified capacity data.",
        chartType: "SCATTER",
        chartData: scatterData,
      };
    }

    case "REV-ADV": {
      // Uses Optimized View: view_lead_time_stats
      let totalLeadDays = 0;
      let count = 0;
      const buckets: Record<string, number> = {
        "0-3 Days": 0,
        "4-14 Days": 0,
        "15-30 Days": 0,
        "30+ Days": 0,
      };

      leadTimeStats.forEach((row) => {
        const days = Number(row.days_in_advance);
        const qty = Number(row.ticket_count);

        if (days >= 0) {
          totalLeadDays += days * qty;
          count += qty;

          if (days <= 3) buckets["0-3 Days"] += qty;
          else if (days <= 14) buckets["4-14 Days"] += qty;
          else if (days <= 30) buckets["15-30 Days"] += qty;
          else buckets["30+ Days"] += qty;
        }
      });

      const avg = count > 0 ? Math.round(totalLeadDays / count) : 0;
      const chartData = Object.entries(buckets).map(([name, value]) => ({
        name,
        value,
      }));

      return {
        code,
        metricMain: `${avg} Days`,
        metricLabel: "Avg Booking Lead Time",
        summary:
          "Distribution of booking lead times showing how far in advance revenue is secured.",
        chartType: "BAR",
        chartData,
      };
    }

    case "REV-TIER": {
      // Use optimized View data
      let maxVal = 0;
      let maxBand = "";

      const chartData = priceBands
        .map((pb) => {
          const val = Number(pb.total_revenue);
          if (val > maxVal) {
            maxVal = val;
            maxBand = pb.price_band_name;
          }
          return { name: pb.price_band_name, value: val };
        })
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);

      return {
        code,
        metricMain: maxBand || "None",
        metricLabel: "Top Revenue Tier",
        summary:
          "Revenue contribution breakdown by price band inventory segments (Source: Server View).",
        chartType: "BAR",
        chartData,
      };
    }

    default:
      throw new Error(`Revenue report code ${code} not implemented.`);
  }
};
