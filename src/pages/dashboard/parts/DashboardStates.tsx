import React from "react";
import { Loader2, AlertCircle } from "lucide-react";
import GlassCard from "../../../components/UI/GlassCard";

export const DashboardLoading: React.FC = () => (
  <div className="h-screen flex items-center justify-center bg-slate-950">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      <p className="text-slate-400 font-medium">Loading dashboard...</p>
    </div>
  </div>
);

interface ErrorProps {
  error: string | null;
  onRetry: () => void;
}

export const DashboardError: React.FC<ErrorProps> = ({ error, onRetry }) => (
  <div className="h-screen flex items-center justify-center bg-slate-950">
    <GlassCard className="p-8 max-w-md text-center">
      <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
        <AlertCircle className="w-6 h-6 text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Unable to load data</h2>
      <p className="text-slate-400 mb-6">
        {error || "An unexpected error occurred while fetching sales data."}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20"
      >
        Try Again
      </button>
    </GlassCard>
  </div>
);
