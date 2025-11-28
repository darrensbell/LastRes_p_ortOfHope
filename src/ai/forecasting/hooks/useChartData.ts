import { useMemo, useState } from "react";
import { ForecastPoint } from "../types";

export type Granularity = "day" | "week" | "month";

export const useChartData = (data: ForecastPoint[]) => {
  const [granularity, setGranularity] = useState<Granularity>("day");

  const aggregatedData = useMemo(() => {
    let runActual = 0;
    const dataWithCumulatives = data.map((pt) => {
      if (pt.actual_daily !== null) runActual += pt.actual_daily;
      return {
        ...pt,
        cumulative_actual: pt.actual_daily !== null ? runActual : null,
      };
    });

    if (granularity === "day") return dataWithCumulatives;

    const map = new Map<string, any>();

    dataWithCumulatives.forEach((pt) => {
      const d = new Date(pt.date);
      let key = pt.date;

      if (granularity === "week") {
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const weekStart = new Date(d.setDate(diff));
        key = weekStart.toISOString().split("T")[0];
      } else if (granularity === "month") {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
      }

      const current = map.get(key) || {
        date: key,
        actual_daily: 0,
        target_daily: 0,
        ai_daily: 0,
        count: 0,
        note: "",
        cumulative_target: 0,
        cumulative_ai: 0,
        cumulative_actual: 0,
      };

      current.actual_daily += pt.actual_daily || 0;
      current.target_daily += pt.target_daily || 0;
      current.ai_daily += pt.ai_daily || 0;
      current.count += 1;

      // Last known cumulative for period
      current.cumulative_target = pt.cumulative_target;
      current.cumulative_ai = pt.cumulative_ai;
      if (pt.cumulative_actual)
        current.cumulative_actual = pt.cumulative_actual;

      if (pt.note && !current.note) current.note = pt.note;

      map.set(key, current);
    });

    return Array.from(map.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }, [data, granularity]);

  // Process data for Log Scale (Plotting values > 0)
  const safeData = useMemo(() => {
    return aggregatedData.map((pt) => ({
      ...pt,
      plot_actual: pt.actual_daily > 0 ? Math.max(1, pt.actual_daily) : null,
      plot_target: pt.target_daily > 0 ? Math.max(1, pt.target_daily) : null,
      plot_ai: pt.ai_daily > 0 ? Math.max(1, pt.ai_daily) : null,
    }));
  }, [aggregatedData]);

  return {
    granularity,
    setGranularity,
    safeData,
  };
};
