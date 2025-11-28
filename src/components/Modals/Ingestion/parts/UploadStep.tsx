import React, { useRef } from "react";
import { Upload, FileText, AlertTriangle, Loader2 } from "lucide-react";

interface Props {
  file: File | null;
  status: "idle" | "uploading" | "error";
  errorMsg: string | null;
  onFileSelect: (file: File) => void;
  onUpload: () => void;
}

const UploadStep: React.FC<Props> = ({
  file,
  status,
  errorMsg,
  onFileSelect,
  onUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          Select CSV File
        </label>
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer
            ${file ? "border-indigo-300 bg-indigo-50/50" : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"}
          `}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".csv"
            onChange={handleFileChange}
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <FileText className="w-8 h-8 text-indigo-600" />
              <p className="text-sm font-medium text-slate-900">{file.name}</p>
              <p className="text-xs text-slate-500">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="w-8 h-8 text-slate-400" />
              <p className="text-sm text-slate-600">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-slate-400">CSV files only</p>
            </div>
          )}
        </div>
      </div>

      {status === "error" && (
        <div className="flex items-start gap-3 p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Ingestion Failed</p>
            <p>{errorMsg}</p>
          </div>
        </div>
      )}

      <button
        onClick={onUpload}
        disabled={!file || status === "uploading"}
        className={`w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-all
          ${
            !file || status === "uploading"
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow"
          }
        `}
      >
        {status === "uploading" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Verifying & Importing...
          </>
        ) : (
          "Start Import"
        )}
      </button>
    </>
  );
};

export default UploadStep;
