import React from "react";
import { Printer, FileText, Loader2 } from "lucide-react";
import Header from "../../../components/Layout/Header";

interface Props {
  eventName: string;
  venueName: string;
  loadingPdf: boolean;
  onPrint: () => void;
  onGeneratePdf: () => void;
  firstPerfDate?: string | null;
  lastPerfDate?: string | null;
}

const EventHeader: React.FC<Props> = ({
  loadingPdf,
  onPrint,
  onGeneratePdf,
}) => {
  // Clean header: No breadcrumb (Hero section handles context now)
  const CenterContent = null;

  const RightActions = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onGeneratePdf}
        disabled={loadingPdf}
        className="no-print flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-300 bg-slate-800/50 border border-white/10 rounded-lg hover:bg-slate-800 hover:text-white transition-colors shadow-sm cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-wait"
        title="Export PDF Report"
      >
        {loadingPdf ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <FileText className="w-3.5 h-3.5" />
        )}
        <span className="hidden md:inline">PDF</span>
      </button>

      <button
        type="button"
        onClick={onPrint}
        className="no-print flex items-center justify-center w-9 h-9 text-slate-400 bg-slate-800/50 border border-white/10 rounded-lg hover:bg-slate-800 hover:text-white transition-colors shadow-sm cursor-pointer active:scale-95"
        title="Print Screen"
      >
        <Printer className="w-4 h-4" />
      </button>
    </div>
  );

  return <Header centerContent={CenterContent} rightActions={RightActions} />;
};

export default EventHeader;
