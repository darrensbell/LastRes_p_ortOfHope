import React, { useEffect, useState } from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { ImportLog } from "../../../../types";
import { getImportLogs } from "../../../../services/home/homeService";

const RecentActivityList: React.FC = () => {
  const [logs, setLogs] = useState<ImportLog[]>([]);

  useEffect(() => {
    getImportLogs(3).then(setLogs).catch(console.error);
  }, []);

  if (logs.length === 0) return null;

  return (
    <div className="mt-6 pt-6 border-t border-slate-100">
      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
        <Clock className="w-3 h-3" /> Recent Activity
      </h4>
      <div className="space-y-2">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-100"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span
                className="text-sm text-slate-600 truncate max-w-[180px]"
                title={log.file_name}
              >
                {log.file_name}
              </span>
            </div>
            <div className="text-xs text-slate-400 flex-shrink-0">
              {new Date(log.imported_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivityList;
