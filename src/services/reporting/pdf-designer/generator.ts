import { jsPDF } from "jspdf";
import { EventDetailData } from "../../../types";
import { getLastTradingDate } from "./utils";

// Section Modules
import { drawHeader } from "./sections/header";
import { drawKpiSection } from "./sections/kpis";
import {
  drawTradingBreakdown,
  drawInventoryAndTransactions,
  drawPriceBands,
} from "./sections/tables";
import { drawVelocitySection, drawChannelSection } from "./sections/visuals";
import { drawFooter } from "./sections/footer";

export const generateEventReport = async (
  eventName: string,
  data: EventDetailData,
) => {
  const doc = new jsPDF();

  // --- PREPARE DATA ---
  const lastActiveDate = getLastTradingDate(data.salesHistory);
  const lastDateStr = lastActiveDate.toISOString().split("T")[0];

  // Yesterday's specific stats
  const yesterdaySales = data.salesHistory.find(
    (d) => d.transaction_date === lastDateStr,
  );
  const yesterdayRevenue = Number(yesterdaySales?.total_gross_value || 0);
  const yesterdayTickets = Number(yesterdaySales?.total_tickets_sold || 0);

  // Global Occupancy Aggregation
  const totalStats = data.stats.reduce(
    (acc, curr) => ({
      sold: acc.sold + curr.total_sold,
      cap: acc.cap + curr.total_capacity_over_run,
    }),
    { sold: 0, cap: 0 },
  );

  const globalOccupancy =
    totalStats.cap > 0 ? (totalStats.sold / totalStats.cap) * 100 : 0;

  // --- EXECUTE RENDER PIPELINE ---

  // 1. Header & Context
  let yPos = drawHeader(doc, eventName, lastActiveDate);

  // 2. KPI Cards (Yesterday's Pulse)
  yPos = drawKpiSection(
    doc,
    yPos,
    data.summary,
    yesterdayRevenue,
    yesterdayTickets,
    globalOccupancy,
  );

  // 3. Last 7 Days Trading Table
  yPos = drawTradingBreakdown(doc, yPos, data.salesHistory);

  // 4. Sales Velocity Sparkline
  yPos = drawVelocitySection(doc, yPos, data.salesHistory);

  // 5. Inventory Alerts & Top Transactions
  yPos = drawInventoryAndTransactions(
    doc,
    yPos,
    data.stats,
    data.recentTransactions,
    lastDateStr,
  );

  // 6. Channel Mix Visualization
  yPos = drawChannelSection(doc, yPos, data.channels);

  // 7. Price Band Table
  yPos = drawPriceBands(doc, yPos, data.priceBands);

  // 8. Footer & Pagination
  drawFooter(doc);

  // --- SAVE FILE ---
  doc.save(`${eventName.replace(/[^a-z0-9]/gi, "_")}_DailyReport.pdf`);
};
