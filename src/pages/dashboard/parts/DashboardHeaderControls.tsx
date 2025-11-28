import React from "react";
import { Printer, Layout } from "lucide-react";
import EventSelector from "./EventSelector";
import { DashboardTimeRange } from "../../../types";

interface ControlsProps {
  allEventNames: string[];
  timeRange: DashboardTimeRange;
  onTimeRangeChange: (range: DashboardTimeRange) => void;
}

export const DashboardCenterControls: React.FC<ControlsProps> = ({
  allEventNames,
  timeRange,
  onTimeRangeChange,
}) => {
  return (
    <div className="flex items-center gap-3 w-full max-w-3xl">
      <div className="flex-1 max-w-md">
        <EventSelector events={allEventNames} />
      </div>

      <div className="h-8 w-px bg-white/5 mx-1 hidden md:block"></div>

      <div className="flex items-center bg-slate-800/50 p-1 rounded-lg">
        {(["1d", "7d", "30d", "90d", "all"] as DashboardTimeRange[]).map(
          (r) => (
            <button
              key={r}
              type="button"
              onClick={() => onTimeRangeChange(r)}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                timeRange === r
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-white hover:bg-white/5"
              }`}
            >
              {r === "all" ? "ALL" : r.toUpperCase()}
            </button>
          ),
        )}
      </div>
    </div>
  );
};

interface ActionsProps {
  onPrint: () => void;
  onEditLayout: () => void;
  isEditingLayout: boolean;
}

export const DashboardRightActions: React.FC<ActionsProps> = ({
  onPrint,
  onEditLayout,
  isEditingLayout,
}) => {
  return (
    <div className="flex items-center gap-2 group">
      <button
        type="button"
        onClick={onEditLayout}
        className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer ${
          isEditingLayout
            ? "bg-indigo-500/20 text-indigo-400 opacity-100"
            : "text-slate-500 hover:text-white hover:bg-white/5"
        }`}
        title="Customize Layout"
      >
        <Layout className="w-4 h-4" />
        <span className="hidden lg:inline">Layout</span>
      </button>
      <button
        type="button"
        onClick={onPrint}
        className="no-print flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-500 hover:text-white rounded-lg transition-all cursor-pointer opacity-0 group-hover:opacity-100"
        title="Print Report"
      >
        <Printer className="w-4 h-4" />
      </button>
    </div>
  );
};
