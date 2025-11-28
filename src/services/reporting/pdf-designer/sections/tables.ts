import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { PDF_COLORS, LAYOUT } from "../styles";
import { formatCurrency, formatNumber } from "../utils";
import { drawSectionHeader } from "../components";
import { EventDetailData } from "../../../../types";

export const drawTradingBreakdown = (
  doc: jsPDF,
  yPos: number,
  salesHistory: EventDetailData["salesHistory"],
): number => {
  yPos = drawSectionHeader(doc, yPos, "Last 7 Days Sales & Variance");

  // 1. Get last 7 days from history
  const sortedHistory = [...salesHistory].sort(
    (a, b) =>
      new Date(b.transaction_date || "").getTime() -
      new Date(a.transaction_date || "").getTime(),
  );
  const last7Days = sortedHistory.slice(0, 7);

  // 2. Build Rows
  const breakdownRows = last7Days.map((day) => {
    const currentDate = new Date(day.transaction_date || "");
    const currentGross = Number(day.total_gross_value || 0);
    const currentTix = Number(day.total_tickets_sold || 0);

    // Find comparison date (current - 7 days)
    const prevDate = new Date(currentDate);
    prevDate.setDate(prevDate.getDate() - 7);
    const prevDateStr = prevDate.toISOString().split("T")[0];

    const prevDayRecord = salesHistory.find(
      (d) => d.transaction_date === prevDateStr,
    );
    const prevGross = Number(prevDayRecord?.total_gross_value || 0);

    let variancePercent = 0;
    if (prevGross > 0) {
      variancePercent = ((currentGross - prevGross) / prevGross) * 100;
    } else if (currentGross > 0) {
      variancePercent = 100; // New growth from zero
    }

    const varSymbol = variancePercent > 0 ? "+" : "";
    const dayName = currentDate.toLocaleDateString("en-GB", {
      weekday: "short",
    });
    const dateStr = currentDate.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });

    return [
      `${dayName}, ${dateStr}`,
      formatNumber(currentTix),
      formatCurrency(currentGross),
      formatCurrency(prevGross),
      `${varSymbol}${Math.round(variancePercent)}%`,
    ];
  });

  autoTable(doc, {
    startY: yPos + 4,
    head: [["Date", "Tickets", "Daily Gross", "Same Day Last Wk", "WoW Diff"]],
    body: breakdownRows,
    theme: "grid",
    headStyles: {
      fillColor: PDF_COLORS.BRAND_DARK,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "right",
    },
    columnStyles: {
      0: { halign: "left", fontStyle: "bold" }, // Date
      1: { halign: "right" },
      2: { halign: "right" },
      3: { halign: "right", textColor: PDF_COLORS.TEXT_SECONDARY },
      4: { halign: "right", fontStyle: "bold" }, // Variance
    },
    didParseCell: function (data) {
      if (data.section === "body" && data.column.index === 4) {
        const text = data.cell.raw as string;
        if (text.startsWith("+")) {
          data.cell.styles.textColor = PDF_COLORS.ACCENT_GREEN;
        } else if (text.startsWith("-")) {
          data.cell.styles.textColor = PDF_COLORS.BRAND_RED;
        }
      }
    },
  });

  return (doc as any).lastAutoTable.finalY + 12;
};

export const drawInventoryAndTransactions = (
  doc: jsPDF,
  yPos: number,
  stats: EventDetailData["stats"],
  recentTransactions: EventDetailData["recentTransactions"],
  lastDateStr: string,
): number => {
  const colWidth = LAYOUT.CONTENT_WIDTH / 2 - 4;

  // Left: Inventory Alert
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(
    PDF_COLORS.BRAND_DARK[0],
    PDF_COLORS.BRAND_DARK[1],
    PDF_COLORS.BRAND_DARK[2],
  );
  doc.text("Inventory Alerts", LAYOUT.MARGIN_X, yPos);

  const alerts = stats
    .filter((s) => s.occupancy_percent > 80 || s.occupancy_percent < 10)
    .slice(0, 5);

  autoTable(doc, {
    startY: yPos + 2,
    head: [["Show", "Occ %", "Status"]],
    body: alerts.map((a) => [
      a.show_time,
      `${a.occupancy_percent}%`,
      a.occupancy_percent > 80 ? "HIGH" : "LOW",
    ]),
    theme: "plain",
    tableWidth: colWidth,
    margin: { left: LAYOUT.MARGIN_X },
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: PDF_COLORS.BRAND_DARK, textColor: 255 },
    columnStyles: {
      2: { fontStyle: "bold", textColor: PDF_COLORS.BRAND_RED },
    },
  });

  // Right: Top 5 Transactions
  doc.text(
    "Top 5 Transactions (Yesterday)",
    LAYOUT.MARGIN_X + colWidth + 8,
    yPos,
  );

  const topTrans = recentTransactions
    .filter((t) => t.transaction_date === lastDateStr)
    .sort((a, b) => (b.sold_gross_value || 0) - (a.sold_gross_value || 0))
    .slice(0, 5);

  autoTable(doc, {
    startY: yPos + 2,
    head: [["Time", "Qty", "Value"]],
    body: topTrans.map((t) => [
      t.show_time || "?",
      t.sold_tickets,
      formatCurrency(t.sold_gross_value),
    ]),
    theme: "plain",
    tableWidth: colWidth,
    margin: { left: LAYOUT.MARGIN_X + colWidth + 8 },
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: PDF_COLORS.BRAND_DARK, textColor: 255 },
    columnStyles: { 2: { halign: "right" } },
  });

  return (doc as any).lastAutoTable.finalY + 12;
};

export const drawPriceBands = (
  doc: jsPDF,
  yPos: number,
  priceBands: EventDetailData["priceBands"],
): number => {
  const bands = priceBands.slice(0, 5);
  autoTable(doc, {
    startY: yPos,
    head: [["Price Band", "Tickets", "Revenue", "Yield"]],
    body: bands.map((pb) => [
      pb.name,
      formatNumber(pb.tickets),
      formatCurrency(pb.revenue),
      formatCurrency(pb.tickets > 0 ? pb.revenue / pb.tickets : 0),
    ]),
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: PDF_COLORS.BRAND_DARK },
    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
      3: { halign: "right" },
    },
  });

  return (doc as any).lastAutoTable.finalY + 12;
};
