import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/global.css";
import App from "./App";

// --- CONSOLE NOISE FILTERING ---
// Recharts generates benign warnings when resizing grid layouts (width=-1).
// We filter these out to keep the console clean for real errors.
const originalWarn = console.warn;
const originalError = console.error;

const shouldSuppress = (args: any[]) => {
  const msg = args
    .map((a) => {
      if (typeof a === "string") return a;
      if (a instanceof Error) return a.message;
      try {
        return String(a);
      } catch (e) {
        return "";
      }
    })
    .join(" ");

  return (
    msg.includes("chart should be greater than 0") ||
    msg.includes("width(-1)") ||
    msg.includes("height(-1)") ||
    msg.includes("width(0)") ||
    msg.includes("height(0)") ||
    msg.includes("defaultProps will be removed") ||
    msg.includes("The width(-1) and height(-1)")
  );
};

console.warn = (...args) => {
  if (!shouldSuppress(args)) originalWarn(...args);
};

console.error = (...args) => {
  if (!shouldSuppress(args)) originalError(...args);
};
// -------------------------------

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
