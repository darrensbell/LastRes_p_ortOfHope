export const PDF_COLORS = {
  BRAND_DARK: [15, 23, 42] as [number, number, number], // Slate-900 (Header Background / Main Text)
  BRAND_RED: [220, 38, 38] as [number, number, number], // Red-600 (TRACK accent)
  ACCENT_BLUE: [79, 70, 229] as [number, number, number], // Indigo-600
  ACCENT_GREEN: [16, 185, 129] as [number, number, number], // Emerald-500
  TEXT_PRIMARY: [51, 65, 85] as [number, number, number], // Slate-700
  TEXT_SECONDARY: [100, 116, 139] as [number, number, number], // Slate-500
  BORDER_LIGHT: [226, 232, 240] as [number, number, number], // Slate-200
  BG_LIGHT: [248, 250, 252] as [number, number, number], // Slate-50
  ALERT_RED: [239, 68, 68] as [number, number, number],
  ALERT_GREEN: [34, 197, 94] as [number, number, number],
};

export const PDF_FONTS = {
  HEADER: "helvetica",
  BODY: "helvetica",
};

export const LAYOUT = {
  MARGIN_X: 14,
  MARGIN_Y: 20,
  CONTENT_WIDTH: 182, // 210 (A4) - 28 (Margins)
  PAGE_HEIGHT: 297,
  PAGE_WIDTH: 210,
};
