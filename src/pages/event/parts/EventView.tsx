import React, { useState, useEffect } from "react";
import { Loader2, AlertCircle, XCircle } from "lucide-react";
import * as RRD from "react-router-dom";
import Footer from "../../../components/Layout/Footer";
import GlassCard from "../../../components/UI/GlassCard";

// Modular parts
import EventHeader from "./EventHeader";
import EventHero from "./EventHero"; // New Component
import EventKPIs from "./EventKPIs";
import EventCharts from "./EventCharts";
import EventTables from "./EventTables";

import { EventDetailData, FetchState } from "../../../types";
import { usePrint } from "../../../hooks/usePrint";
import { useEventPdf } from "../../../hooks/useEventPdf";
import { getEventDateRange } from "../../../services/sales/getForecastingData";

// Fix for environment where react-router-dom types are missing or mismatched
const { Link } = RRD as any;

interface Props {
  eventName: string;
  data: EventDetailData | null;
  state: FetchState;
  error: string | null;
  onRetry: () => void;
}

const EventView: React.FC<Props> = ({
  eventName,
  data,
  state,
  error,
  onRetry,
}) => {
  const [errorLogs, setErrorLogs] = useState<{ id: string; msg: string }[]>([]);
  const [dateRange, setDateRange] = useState<{
    firstPerf: string | null;
    lastPerf: string | null;
  }>({ firstPerf: null, lastPerf: null });

  const { handlePrint, printError } = usePrint(`Report_${eventName}`);
  const { generatePdf, loadingPdf, pdfError } = useEventPdf(eventName, data);

  const removeError = (id: string) => {
    setErrorLogs((prev) => prev.filter((e) => e.id !== id));
  };

  useEffect(() => {
    if (printError)
      setErrorLogs((prev) => [
        ...prev,
        { id: Math.random().toString(), msg: `Print failed: ${printError}` },
      ]);
    if (pdfError)
      setErrorLogs((prev) => [
        ...prev,
        { id: Math.random().toString(), msg: `PDF Export failed: ${pdfError}` },
      ]);
  }, [printError, pdfError]);

  // Fetch date range for the header "Run Dates"
  useEffect(() => {
    if (eventName) {
      getEventDateRange(eventName).then((r) =>
        setDateRange({ firstPerf: r.firstPerformance, lastPerf: r.maxDate }),
      );
    }
  }, [eventName]);

  if (state === FetchState.LOADING) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-slate-400 font-medium">Loading event data...</p>
        </div>
      </div>
    );
  }

  if (state === FetchState.ERROR || (state === FetchState.SUCCESS && !data)) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <GlassCard className="p-8 max-w-md text-center">
          <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
            <AlertCircle className="w-6 h-6 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            Unable to load event
          </h2>
          <p className="text-slate-400 mb-6">
            {error || "Could not find data for this event."}
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg font-medium hover:bg-slate-700 transition-colors"
            >
              Back to Dashboard
            </Link>
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-500 transition-colors cursor-pointer shadow-lg shadow-indigo-500/20"
            >
              Try Again
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!data) return null;

  const venueName =
    data.shows.length > 0 ? data.shows[0].venue_name : "Unknown Venue";

  return (
    <div className="h-full flex flex-col bg-slate-950 overflow-hidden font-sans">
      <EventHeader
        eventName={eventName}
        venueName={venueName}
        loadingPdf={loadingPdf}
        onPrint={handlePrint}
        onGeneratePdf={generatePdf}
      />

      <main className="flex-1 overflow-y-auto scroll-smooth">
        <div className="max-w-[1600px] w-full mx-auto px-6 py-8">
          {/* New Spacious Hero Section */}
          <EventHero
            eventName={eventName}
            venueName={venueName}
            firstPerfDate={dateRange.firstPerf}
            lastPerfDate={dateRange.lastPerf}
          />

          {/* Print Only Header (Fallback if Hero isn't sufficient for print styles) */}
          <div className="hidden print:block mb-8">
            <h1 className="text-3xl font-bold text-black">
              {eventName} - Executive Report
            </h1>
            <p className="text-sm text-gray-600">
              Generated on {new Date().toLocaleDateString()} • TheatreSalesPro
            </p>
          </div>

          {/* Error Logs Bar */}
          {errorLogs.length > 0 && (
            <div className="mb-6 space-y-2 no-print">
              {errorLogs.map((err) => (
                <div
                  key={err.id}
                  className="bg-red-500/10 border border-red-500/20 p-4 rounded-lg flex justify-between items-center animate-in fade-in slide-in-from-top-2"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    <span className="text-sm text-red-400 font-medium">
                      {err.msg}
                    </span>
                  </div>
                  <button
                    onClick={() => removeError(err.id)}
                    className="text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 
             EXECUTIVE REPORT LAYOUT
             1. High Level KPIs (Rows A & B)
             2. Visuals (Charts)
             3. Detail Tables
          */}
          <EventKPIs data={data} firstPerfDate={dateRange.firstPerf} />

          <div className="mt-8">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-indigo-500 rounded-full"></span>
              Performance Visuals
            </h3>
            <EventCharts data={data} />
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-emerald-500 rounded-full"></span>
              Data Grids
            </h3>
            <EventTables data={data} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default EventView;
