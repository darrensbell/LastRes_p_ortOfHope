import { jsPDF } from "jspdf";
import { PDF_COLORS, LAYOUT } from "../styles";
import { drawSparkline, drawSectionHeader } from "../components";
import { EventDetailData } from "../../../../types";

export const drawVelocitySection = (
  doc: jsPDF,
  yPos: number,
  salesHistory: EventDetailData["salesHistory"],
): number => {
  yPos = drawSectionHeader(doc, yPos, "Revenue Trend (Last 14 Days)");

  // Get last 14 days of sales for sparkline
  const last14 = salesHistory
    .slice(-14)
    .map((d) => Number(d.total_gross_value || 0));

  drawSparkline(
    doc,
    LAYOUT.MARGIN_X,
    yPos + 6,
    LAYOUT.CONTENT_WIDTH,
    20,
    last14,
    PDF_COLORS.BRAND_RED,
  );

  return yPos + 30;
};

export const drawChannelSection = (
  doc: jsPDF,
  yPos: number,
  channels: EventDetailData["channels"],
): number => {
  yPos = drawSectionHeader(doc, yPos, "Channel Mix & Price Band Performance");

  const topChannels = channels.slice(0, 4);
  const totalChannelSales = topChannels.reduce((sum, c) => sum + c.value, 0);

  let currentX = LAYOUT.MARGIN_X;
  const barY = yPos + 10;

  doc.setFontSize(8);
  doc.setTextColor(
    PDF_COLORS.TEXT_SECONDARY[0],
    PDF_COLORS.TEXT_SECONDARY[1],
    PDF_COLORS.TEXT_SECONDARY[2],
  );
  doc.text("Channel Distribution:", LAYOUT.MARGIN_X, yPos + 5);

  topChannels.forEach((ch, idx) => {
    const pct = totalChannelSales > 0 ? ch.value / totalChannelSales : 0;
    const w = pct * LAYOUT.CONTENT_WIDTH;
    const color =
      idx % 2 === 0 ? PDF_COLORS.ACCENT_BLUE : PDF_COLORS.ACCENT_GREEN;

    // Draw segment
    doc.setFillColor(color[0], color[1], color[2]);
    doc.rect(currentX, barY, w, 6, "F");

    // Label
    if (w > 15) {
      doc.setTextColor(255, 255, 255);
      doc.text(`${Math.round(pct * 100)}%`, currentX + 2, barY + 4);
    }

    // Legend below
    doc.setFillColor(color[0], color[1], color[2]);
    doc.circle(LAYOUT.MARGIN_X + idx * 40, barY + 12, 2, "F");
    doc.setTextColor(
      PDF_COLORS.TEXT_PRIMARY[0],
      PDF_COLORS.TEXT_PRIMARY[1],
      PDF_COLORS.TEXT_PRIMARY[2],
    );
    doc.text(
      ch.name.substring(0, 10),
      LAYOUT.MARGIN_X + idx * 40 + 4,
      barY + 13,
    );

    currentX += w;
  });

  return barY + 20;
};
