import { jsPDF } from "jspdf";
import { LAYOUT } from "../styles";
import { formatCurrency, formatNumber } from "../utils";
import { drawKpiCard } from "../components";
import { EventDetailData } from "../../../../types";

export const drawKpiSection = (
  doc: jsPDF,
  yPos: number,
  summary: EventDetailData["summary"],
  yesterdayRevenue: number,
  yesterdayTickets: number,
  globalOccupancy: number,
): number => {
  // Pulse Cards (5 Across - Red/White High Contrast)
  // Page Content Width ~182mm
  // 5 cards, 4mm gap = 16mm total gap
  // (182 - 16) / 5 = 33.2mm per card
  const cardWidth = 33.2;
  const cardHeight = 28;
  const gap = 4;

  // 1. Yesterday Gross
  drawKpiCard(
    doc,
    LAYOUT.MARGIN_X,
    yPos,
    cardWidth,
    cardHeight,
    "Yest. Gross",
    formatCurrency(yesterdayRevenue),
    "Trading Close",
    true,
  );

  // 2. Yesterday Tickets
  drawKpiCard(
    doc,
    LAYOUT.MARGIN_X + cardWidth + gap,
    yPos,
    cardWidth,
    cardHeight,
    "Yest. Tix",
    formatNumber(yesterdayTickets),
    "Units Sold",
    true,
  );

  // 3. Total Gross
  drawKpiCard(
    doc,
    LAYOUT.MARGIN_X + (cardWidth + gap) * 2,
    yPos,
    cardWidth,
    cardHeight,
    "Total Revenue",
    formatCurrency(summary.total_gross_value),
    "Life of Run",
    true,
  );

  // 4. ATP
  drawKpiCard(
    doc,
    LAYOUT.MARGIN_X + (cardWidth + gap) * 3,
    yPos,
    cardWidth,
    cardHeight,
    "Avg Price",
    formatCurrency(summary.average_ticket_price),
    "Per Ticket",
    true,
  );

  // 5. Occupancy
  drawKpiCard(
    doc,
    LAYOUT.MARGIN_X + (cardWidth + gap) * 4,
    yPos,
    cardWidth,
    cardHeight,
    "Occupancy",
    `${Math.round(globalOccupancy)}%`,
    "Run Average",
    true,
  );

  return yPos + cardHeight + 12;
};
