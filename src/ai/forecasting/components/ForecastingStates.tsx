import React from "react";
import { BrainCircuit, Loader2 } from "lucide-react";

export const ForecastingEmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
    <BrainCircuit className="w-16 h-16 mb-4 opacity-50 text-indigo-500" />
    <h2 className="text-xl font-bold text-slate-300">
      Select a show to begin forecasting
    </h2>
  </div>
);

export const ForecastingLoadingState: React.FC = () => (
  <div className="h-[400px] flex items-center justify-center bg-slate-900/50 rounded-2xl border border-white/5">
    <div className="flex flex-col items-center gap-3 animate-pulse">
      <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      <p className="text-slate-400 font-medium">
        Comparing against historical DNA...
      </p>
    </div>
  </div>
);
