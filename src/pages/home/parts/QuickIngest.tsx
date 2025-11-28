import React, { useCallback } from "react";
import { UploadCloud, CheckCircle2, Clock } from "lucide-react";
import { useDropzone } from "react-dropzone";
import GlassCard from "../../../components/UI/GlassCard";
import { uploadSalesCsv } from "../../../services/ingestion/uploadSalesCsv";
import { ImportLog } from "../../../types";

interface Props {
  logs: ImportLog[];
  onUploadSuccess: () => void;
}

const QuickIngest: React.FC<Props> = ({ logs, onUploadSuccess }) => {
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        try {
          await uploadSalesCsv(acceptedFiles[0]);
          onUploadSuccess();
        } catch (err) {
          console.error(err);
          alert("Upload failed. Please try again.");
        }
      }
    },
    [onUploadSuccess],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
      {/* Drop Zone */}
      <div className="lg:col-span-2">
        <GlassCard className="h-full relative overflow-hidden group">
          <div
            {...getRootProps()}
            className={`h-full flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-all cursor-pointer
               ${isDragActive ? "border-indigo-400 bg-indigo-500/10" : "border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800/50"}
             `}
          >
            <input {...getInputProps()} />
            <div className="p-4 bg-slate-800 rounded-full mb-4 group-hover:scale-110 transition-transform shadow-xl">
              <UploadCloud className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">
              Drag & Drop Sales CSV
            </h3>
            <p className="text-sm text-slate-400">
              or click to browse file system
            </p>
          </div>
        </GlassCard>
      </div>

      {/* History Log */}
      <div className="lg:col-span-1">
        <GlassCard className="h-full p-6">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4" /> Recent Uploads
          </h3>
          <div className="space-y-4">
            {logs.length === 0 ? (
              <p className="text-sm text-slate-500 italic">
                No recent history.
              </p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5" />
                  <div className="min-w-0">
                    <p
                      className="text-sm font-medium text-slate-200 truncate"
                      title={log.file_name}
                    >
                      {log.file_name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500">
                        {new Date(log.imported_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span className="text-[10px] font-bold text-slate-600 bg-slate-800 px-1.5 rounded">
                        {log.row_count} rows
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default QuickIngest;
