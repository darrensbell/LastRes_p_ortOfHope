import { jsPDF } from "jspdf";
import { PDF_COLORS, LAYOUT } from "../styles";
import { formatDate } from "../utils";

export const drawHeader = (
  doc: jsPDF,
  eventName: string,
  reportDate: Date,
): number => {
  // Dark Blue Background Strip
  doc.setFillColor(
    PDF_COLORS.BRAND_DARK[0],
    PDF_COLORS.BRAND_DARK[1],
    PDF_COLORS.BRAND_DARK[2],
  );
  doc.rect(0, 0, LAYOUT.PAGE_WIDTH, 24, "F");

  // Logo - Adjusted Position and "Heavy" Simulation
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);

  const logoY = 17;
  doc.text("Theatre", 14, logoY);
  doc.text("Theatre", 14.1, logoY); // Smear for faux-black weight

  const w = doc.getTextWidth("Theatre");
  doc.setTextColor(
    PDF_COLORS.BRAND_RED[0],
    PDF_COLORS.BRAND_RED[1],
    PDF_COLORS.BRAND_RED[2],
  );
  doc.text("TRACK", 14 + w, logoY);
  doc.text("TRACK", 14.1 + w, logoY);

  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text("®", 14 + w + doc.getTextWidth("TRACK"), 12);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(203, 213, 225); // Slate-300
  doc.text("Daily Sales Report", LAYOUT.PAGE_WIDTH - 14, 16, {
    align: "right",
  });

  // Report Context
  let yPos = 40;
  doc.setFontSize(18);
  doc.setTextColor(
    PDF_COLORS.BRAND_DARK[0],
    PDF_COLORS.BRAND_DARK[1],
    PDF_COLORS.BRAND_DARK[2],
  );
  doc.setFont("helvetica", "bold");
  doc.text(eventName, LAYOUT.MARGIN_X, yPos);

  doc.setFontSize(10);
  doc.setTextColor(
    PDF_COLORS.TEXT_SECONDARY[0],
    PDF_COLORS.TEXT_SECONDARY[1],
    PDF_COLORS.TEXT_SECONDARY[2],
  );
  doc.setFont("helvetica", "normal");
  doc.text(`Report Date: ${formatDate(reportDate)}`, LAYOUT.MARGIN_X, yPos + 6);

  return yPos + 14;
};
