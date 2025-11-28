import React, { Suspense, lazy, useEffect, useState } from "react";
import * as RRD from "react-router-dom";
import ErrorBoundary from "./src/components/Layout/ErrorBoundary";
import { Loader2, WifiOff } from "lucide-react";
import MobileNav from "./src/components/Layout/MobileNav";

// Fix for environment where react-router-dom types are missing or mismatched
const { BrowserRouter, Routes, Route } = RRD as any;

// [04] Route-Level Code Splitting
const HomeRoute = lazy(() => import("./src/pages/home/index"));
const DashboardRoute = lazy(() => import("./src/pages/dashboard/index"));
const EventRoute = lazy(() => import("./src/pages/event/index"));
const AiSuiteRoute = lazy(() => import("./src/pages/ai-suite/index"));
const ShowsRoute = lazy(() => import("./src/pages/shows/index"));
const ForecastingRoute = lazy(
  () => import("./src/ai/forecasting/ForecastingDashboard"),
);

const LoadingFallback = () => (
  <div className="h-screen w-screen flex items-center justify-center bg-slate-900 text-indigo-400">
    <Loader2 className="w-10 h-10 animate-spin" />
  </div>
);

const App: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div
          className={`h-screen w-screen overflow-hidden flex flex-col bg-slate-900 text-slate-200 transition-all duration-500 ${isOffline ? "grayscale" : ""}`}
        >
          {isOffline && (
            <div className="bg-red-500 text-white text-xs font-bold text-center py-1 z-[100] flex items-center justify-center gap-2">
              <WifiOff className="w-3 h-3" />
              OFFLINE MODE - DATA MAY BE STALE
            </div>
          )}

          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/dashboard" element={<DashboardRoute />} />
              <Route path="/event/:eventName" element={<EventRoute />} />
              <Route path="/ai-suite" element={<AiSuiteRoute />} />
              <Route path="/ai-forecasting" element={<ForecastingRoute />} />
              <Route
                path="/ai-forecasting/:eventName"
                element={<ForecastingRoute />}
              />
              <Route path="/shows" element={<ShowsRoute />} />
            </Routes>
          </Suspense>

          <MobileNav />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
