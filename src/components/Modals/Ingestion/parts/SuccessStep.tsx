import React from "react";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import {
  IngestionResult,
  MissingShowDefinition,
} from "../../../../services/ingestion/uploadSalesCsv";

interface Props {
  result: IngestionResult;
  missingDefinitions: MissingShowDefinition[];
  onClose: () => void;
  onStartOnboarding: () => void;
}

const SuccessStep: React.FC<Props> = ({
  result,
  missingDefinitions,
  onClose,
  onStartOnboarding,
}) => {
  return (
    <div className="text-center py-2">
      <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
        <CheckCircle2 className="w-6 h-6" />
      </div>
      <p className="text-slate-800 font-bold text-lg">Import Verified</p>
      <p className="text-slate-600 mt-1">{result.message}</p>

      {/* Gap Analysis Alert */}
      {missingDefinitions.length > 0 && (
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-left">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-800">
                Configuration Required
              </p>
              <p className="text-xs text-amber-700 mt-1">
                We imported the sales, but detected{" "}
                <strong className="font-bold">
                  {missingDefinitions.length} new show configurations
                </strong>{" "}
                (venue, capacity, etc) that are missing.
              </p>
            </div>
          </div>
          <button
            onClick={onStartOnboarding}
            className="mt-3 w-full py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            Configure New Shows <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Only show Close if NO gaps, or if user wants to ignore gaps */}
      {missingDefinitions.length === 0 && (
        <button
          onClick={onClose}
          className="mt-6 w-full py-2 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
        >
          Close
        </button>
      )}

      {missingDefinitions.length > 0 && (
        <button
          onClick={onClose}
          className="mt-3 text-xs text-slate-400 hover:text-slate-600 underline"
        >
          Skip configuration for now
        </button>
      )}
    </div>
  );
};

export default SuccessStep;
