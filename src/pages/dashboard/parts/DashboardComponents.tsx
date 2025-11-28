import React from "react";
import { AlertCircle, XCircle, RefreshCw } from "lucide-react";

interface ErrorLogProps {
  logs: { id: string; msg: string }[];
  onRemove: (id: string) => void;
}

export const DashboardErrorLog: React.FC<ErrorLogProps> = ({
  logs,
  onRemove,
}) => {
  if (logs.length === 0) return null;
  return (
    <div className="mb-6 space-y-2 no-print">
      {logs.map((err) => (
        <div
          key={err.id}
          className="bg-red-500/10 border border-red-500/20 p-4 rounded-lg flex justify-between items-center animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-400 font-medium">{err.msg}</span>
          </div>
          <button
            onClick={() => onRemove(err.id)}
            className="text-red-400 hover:text-red-300 transition-colors"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const DashboardRefreshIndicator: React.FC<{ visible: boolean }> = ({
  visible,
}) => {
  if (!visible) return null;
  return (
    <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-40 bg-indigo-500 text-white px-4 py-1 rounded-b-lg shadow-lg text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-2">
      <RefreshCw className="w-3 h-3 animate-spin" />
      <span>Syncing latest data...</span>
    </div>
  );
};
