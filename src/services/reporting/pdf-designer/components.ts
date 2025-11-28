import { jsPDF } from "jspdf";
import { PDF_COLORS, LAYOUT } from "./styles";

// Draw a stylized KPI Card
export const drawKpiCard = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  title: string,
  value: string,
  subValue?: string,
  isFilled: boolean = false,
) => {
  if (isFilled) {
    // Red Background (Brand Red)
    doc.setFillColor(
      PDF_COLORS.BRAND_RED[0],
      PDF_COLORS.BRAND_RED[1],
      PDF_COLORS.BRAND_RED[2],
    );
    doc.setDrawColor(
      PDF_COLORS.BRAND_RED[0],
      PDF_COLORS.BRAND_RED[1],
      PDF_COLORS.BRAND_RED[2],
    );
    doc.roundedRect(x, y, width, height, 2, 2, "FD");

    // White Text for Title/Value
    doc.setTextColor(255, 255, 255);
  } else {
    // Standard White Card
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(
      PDF_COLORS.BORDER_LIGHT[0],
      PDF_COLORS.BORDER_LIGHT[1],
      PDF_COLORS.BORDER_LIGHT[2],
    );
    doc.roundedRect(x, y, width, height, 2, 2, "FD");
    doc.setTextColor(
      PDF_COLORS.TEXT_SECONDARY[0],
      PDF_COLORS.TEXT_SECONDARY[1],
      PDF_COLORS.TEXT_SECONDARY[2],
    );
  }

  // Title
  doc.setFontSize(7); // Compact font for 5-up layout
  doc.setFont("helvetica", "bold");
  // If not filled, use grey, otherwise kept white from above
  if (!isFilled)
    doc.setTextColor(
      PDF_COLORS.TEXT_SECONDARY[0],
      PDF_COLORS.TEXT_SECONDARY[1],
      PDF_COLORS.TEXT_SECONDARY[2],
    );
  doc.text(title.toUpperCase(), x + 3, y + 8);

  // Value
  doc.setFontSize(10); // Compact font for values
  doc.setFont("helvetica", "bold");
  if (!isFilled)
    doc.setTextColor(
      PDF_COLORS.BRAND_DARK[0],
      PDF_COLORS.BRAND_DARK[1],
      PDF_COLORS.BRAND_DARK[2],
    );
  doc.text(value, x + 3, y + 17);

  // SubValue
  if (subValue) {
    doc.setFontSize(6);
    doc.setFont("helvetica", "normal");
    if (!isFilled) {
      doc.setTextColor(
        PDF_COLORS.ACCENT_BLUE[0],
        PDF_COLORS.ACCENT_BLUE[1],
        PDF_COLORS.ACCENT_BLUE[2],
      );
    } else {
      // Slightly transparent white or just white
      doc.setTextColor(255, 255, 255);
    }
    doc.text(subValue, x + 3, y + 24);
  }
};

// Draw a Sparkline (Line Graph)
export const drawSparkline = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  dataPoints: number[],
  color: number[] = PDF_COLORS.ACCENT_BLUE,
) => {
  if (dataPoints.length < 2) return;

  const min = Math.min(...dataPoints);
  const max = Math.max(...dataPoints);
  const range = max - min || 1;
  const stepX = width / (dataPoints.length - 1);

  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setLineWidth(0.5);

  let prevX = x;
  let prevY = y + height - ((dataPoints[0] - min) / range) * height;

  for (let i = 1; i < dataPoints.length; i++) {
    const currX = x + i * stepX;
    const currY = y + height - ((dataPoints[i] - min) / range) * height;
    doc.line(prevX, prevY, currX, currY);
    prevX = currX;
    prevY = currY;
  }

  // Draw dot at end
  doc.setFillColor(color[0], color[1], color[2]);
  doc.circle(prevX, prevY, 1, "F");
};

// Draw a simple stacked bar (Percentage Bar)
export const drawProgressBar = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  percent: number,
  color: number[] = PDF_COLORS.ACCENT_GREEN,
) => {
  // Bg
  doc.setFillColor(
    PDF_COLORS.BG_LIGHT[0],
    PDF_COLORS.BG_LIGHT[1],
    PDF_COLORS.BG_LIGHT[2],
  );
  doc.roundedRect(x, y, width, height, height / 2, height / 2, "F");

  // Fill
  const fillWidth = (Math.min(percent, 100) / 100) * width;
  if (fillWidth > 0) {
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(x, y, fillWidth, height, height / 2, height / 2, "F");
  }
};

export const drawSectionHeader = (doc: jsPDF, y: number, title: string) => {
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(
    PDF_COLORS.BRAND_DARK[0],
    PDF_COLORS.BRAND_DARK[1],
    PDF_COLORS.BRAND_DARK[2],
  );
  doc.text(title, LAYOUT.MARGIN_X, y);

  // Underline
  doc.setDrawColor(
    PDF_COLORS.BORDER_LIGHT[0],
    PDF_COLORS.BORDER_LIGHT[1],
    PDF_COLORS.BORDER_LIGHT[2],
  );
  doc.setLineWidth(0.1);
  doc.line(LAYOUT.MARGIN_X, y + 2, LAYOUT.PAGE_WIDTH - LAYOUT.MARGIN_X, y + 2);

  return y + 8;
};
