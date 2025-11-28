import { ReportPayload, AnalyticsData } from "../types";

export const getStrategyReport = (
  code: string,
  {
    summaries,
    dowStats,
    leadTimeStats,
    capacityStats,
    lifecycleStats,
  }: AnalyticsData,
): ReportPayload => {
  switch (code) {
    case "STR-LEAD": {
      // Replaced raw sales loop with view_lead_time_stats
      const buckets: Record<string, number> = {
        "Early (>30d)": 0,
        Standard: 0,
        "Last Minute (<3d)": 0,
      };

      leadTimeStats.forEach((row) => {
        const days = Number(row.days_in_advance);
        const val = Number(row.ticket_count || 0);

        if (days > 30) buckets["Early (>30d)"] += val;
        else if (days < 3) buckets["Last Minute (<3d)"] += val;
        else buckets["Standard"] += val;
      });

      const chartData = Object.entries(buckets).map(([name, value]) => ({
        name,
        value,
      }));

      return {
        code,
        metricMain: "Strategic",
        metricLabel: "Volume Segmentation",
        summary:
          "Ticket volume concentration by customer planning horizon (Source: Lead Time View).",
        chartType: "PIE",
        chartData,
      };
    }

    case "STR-DOW": {
      // Uses Optimized View: view_day_of_week_stats
      const chartData = dowStats.map((d) => ({
        name: d.day_name.trim().substring(0, 3), // "Monday" -> "Mon"
        value: Number(d.total_revenue),
      }));

      let bestDay = "";
      let maxVal = 0;
      chartData.forEach((c) => {
        if (c.value > maxVal) {
          maxVal = c.value;
          bestDay = c.name;
        }
      });

      return {
        code,
        metricMain: bestDay,
        metricLabel: "Highest Grossing Day",
        summary:
          "Cumulative revenue weighting by day of the week (Source: Server View).",
        chartType: "BAR",
        chartData,
      };
    }

    case "STR-OPP": {
      // Replaced manual capacity calc with view_event_capacity_stats
      let totalOpp = 0;
      const eventOppData: any[] = [];

      summaries.forEach((s: any) => {
        const sold = Number(s.total_tickets_sold || 0);
        const rev = Number(s.total_gross_value || 0);

        // Lookup capacity from view
        const capStat = capacityStats.find(
          (c) => c.event_name === s.event_name,
        );
        const capacity = Number(capStat?.total_event_capacity || 0);

        // ATP
        const atp = sold > 0 ? rev / sold : 0;

        // Calculate Unsold
        const unsold = Math.max(0, capacity - sold);

        // Opportunity
        const oppVal = unsold * atp;

        totalOpp += oppVal;
        if (oppVal > 0) {
          eventOppData.push({
            name: s.event_name,
            value: Math.round(oppVal),
          });
        }
      });

      const chartData = eventOppData
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);

      return {
        code,
        metricMain: `£${Math.round(totalOpp).toLocaleString()}`,
        metricLabel: "Est. Unrealized Revenue",
        summary:
          "Estimated revenue opportunity cost based on unsold capacity (Source: Capacity View).",
        chartType: "BAR",
        chartData,
      };
    }

    case "STR-LIFE": {
      // Maps database phase strings to a strict sort order for the chart
      const sortOrder: Record<string, number> = {
        "Launch Week (0-7d)": 1,
        "Week 2 (7-14d)": 2,
        "Month 1 Remainder (14-28d)": 3,
        "Month 2 Early (28-45d)": 4,
        "Month 2 Late (45-60d)": 5,
        "Month 3 (60-90d)": 6,
        "Month 4 (90-120d)": 7,
        "Long Tail (120d+)": 8,
      };

      const bucketMap = new Map<string, number>();
      let totalRevenue = 0;

      // Aggregate all events into global buckets
      lifecycleStats.forEach((row) => {
        const phase = row.lifecycle_phase || "Unknown";
        const rev = Number(row.total_revenue || 0);
        bucketMap.set(phase, (bucketMap.get(phase) || 0) + rev);
        totalRevenue += rev;
      });

      const chartData = Array.from(bucketMap.entries())
        .map(([name, value]) => ({ name, value, order: sortOrder[name] || 99 }))
        .sort((a, b) => a.order - b.order)
        .map((item) => ({
          name: item.name.split("(")[0].trim(), // Cleanup label for chart
          value: item.value,
        }));

      // Determine dominant phase
      let maxVal = 0;
      let dominant = "Balanced";
      chartData.forEach((d) => {
        if (d.value > maxVal) {
          maxVal = d.value;
          dominant = d.name;
        }
      });

      return {
        code,
        metricMain: dominant,
        metricLabel: "Dominant Sales Phase",
        summary: `Lifecycle analysis reveals your inventory moves fastest during the '${dominant}' phase. This curve informs when to spend marketing budget.`,
        chartType: "BAR",
        chartData,
      };
    }

    default:
      throw new Error(`Strategy report code ${code} not implemented.`);
  }
};
