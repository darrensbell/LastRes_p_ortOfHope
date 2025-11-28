import React from "react";
import { X, FileBarChart, Loader2, Download } from "lucide-react";
import ReportRenderer from "./ReportRenderer";
import { ReportPayload } from "../../../services/analytics/fetchReportData";
import { AIModuleDefinition } from "../../../services/ai/registry";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  data: ReportPayload | null;
  moduleDef: AIModuleDefinition | null;
}

const ReportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  loading,
  data,
  moduleDef,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        {/* Executive Header */}
        <div className="bg-slate-900 px-8 py-6 flex justify-between items-start flex-none">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold tracking-widest uppercase mb-1">
              <FileBarChart className="w-4 h-4" />
              <span>Executive Intelligence Report</span>
            </div>
            <h2 className="text-2xl font-black text-white">
              {moduleDef?.title || "Report Loading..."}
            </h2>
            <p className="text-slate-400 text-sm mt-1 font-mono">
              {moduleDef?.code}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-600" />
              <p>Generating underlying report analysis...</p>
            </div>
          ) : data ? (
            <div className="space-y-8">
              {/* Top Metrics Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold mb-2">
                    Primary Metric
                  </p>
                  <div className="text-4xl font-black text-slate-900">
                    {data.metricMain}
                  </div>
                  <p className="text-sm text-indigo-600 font-medium mt-1">
                    {data.metricLabel}
                  </p>
                </div>

                <div className="col-span-2 bg-indigo-50 p-6 rounded-xl border border-indigo-100 shadow-sm">
                  <p className="text-xs text-indigo-800 uppercase tracking-wide font-bold mb-2">
                    Executive Summary
                  </p>
                  <p className="text-slate-700 text-lg leading-relaxed">
                    {data.summary}
                  </p>
                </div>
              </div>

              {/* Visualisation Area */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">
                  Data Visualization
                </h3>
                <div className="min-h-[300px]">
                  <ReportRenderer data={data} />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-red-500 py-10">
              Failed to load report data. Please try again.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 flex-none">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
          >
            Close
          </button>
          <button
            disabled={loading}
            className="px-4 py-2 bg-slate-900 text-white font-medium rounded-lg flex items-center gap-2 hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
