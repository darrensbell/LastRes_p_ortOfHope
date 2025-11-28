import React from "react";
import { CheckCircle2, ShieldAlert, AlertTriangle } from "lucide-react";

interface SuccessProps {
  msg: string | null;
}

export const SuccessBanner: React.FC<SuccessProps> = ({ msg }) => {
  if (!msg) return null;
  return (
    <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-[100] bg-emerald-500 text-white px-6 py-2 rounded-b-lg shadow-lg font-bold flex items-center gap-2 animate-in slide-in-from-top-2">
      <CheckCircle2 className="w-5 h-5" />
      {msg}
    </div>
  );
};

interface SaveErrorProps {
  error: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const SaveErrorModal: React.FC<SaveErrorProps> = ({
  error,
  isOpen,
  onClose,
}) => {
  if (!error || !isOpen) return null;
  return (
    <div className="fixed top-10 left-1/2 transform -translate-x-1/2 z-[60] bg-red-500 text-white px-6 py-3 rounded-lg shadow-2xl font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-4 max-w-lg border-2 border-slate-900">
      <ShieldAlert className="w-6 h-6 flex-shrink-0" />
      <div>
        <div className="text-sm uppercase tracking-wider opacity-80">
          Database Error
        </div>
        <div className="text-sm font-medium">{error}</div>
      </div>
      <button
        onClick={onClose}
        className="ml-auto hover:bg-white/20 p-1 rounded"
      >
        X
      </button>
    </div>
  );
};

interface PageErrorProps {
  error: string | null;
}

export const PageErrorBanner: React.FC<PageErrorProps> = ({ error }) => {
  if (!error) return null;
  return (
    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-4 text-red-400">
      <AlertTriangle className="w-6 h-6 flex-shrink-0" />
      <div>
        <h3 className="font-bold text-sm uppercase tracking-wide mb-1">
          Database Access Blocked
        </h3>
        <p className="text-sm">
          {error.includes("42501")
            ? "Row Level Security (RLS) is enabled but no policies exist for the 'dbce_sales' schema. Please run the provided SQL policies."
            : error}
        </p>
      </div>
    </div>
  );
};
