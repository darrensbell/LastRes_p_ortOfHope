import React, { useEffect, useState, useCallback } from "react";
import {
  Database,
  RefreshCw,
  XCircle,
  Server,
  ShieldCheck,
} from "lucide-react";
import {
  getSystemStatus,
  SystemStatus,
} from "../../services/admin/getSystemStatus";
import { formatNumber } from "../../utils/currency";

const Footer: React.FC = () => {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(false);

  const checkStatus = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getSystemStatus();
      setStatus(result);
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  }, []);

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 60000);
    return () => clearInterval(interval);
  }, [checkStatus]);

  return (
    <footer className="bg-slate-950 border-t border-white/5 py-3 px-6 flex-none z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium">
        {/* Left: Brand / Context */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
            <span>Admin System Status</span>
          </div>
          <span className="hidden md:inline text-slate-800">|</span>
          <div className="flex items-center gap-1.5">
            <span>Database Connection:</span>
            {status?.isConnected ? (
              <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                <div className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </div>
                <span>Active</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">
                <XCircle className="w-3 h-3" />
                <span>Disconnected</span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Stats */}
        <div className="flex items-center gap-6">
          <div
            className="flex items-center gap-2"
            title="Total rows in Sales table"
          >
            <Database className="w-3.5 h-3.5 text-slate-600" />
            <span>
              Records:{" "}
              <strong className="text-slate-300">
                {status ? formatNumber(status.recordCount) : "-"}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2" title="Round-trip latency">
            <Server className="w-3.5 h-3.5 text-slate-600" />
            <span>
              Latency:{" "}
              <strong className="text-slate-300">
                {status ? `${status.latencyMs}ms` : "-"}
              </strong>
            </span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <span>Last check: {status?.lastChecked.toLocaleTimeString()}</span>
          <button
            onClick={checkStatus}
            disabled={loading}
            className="p-1.5 hover:bg-white/5 rounded-md text-slate-400 hover:text-white transition-colors disabled:opacity-50"
            title="Refresh Connection Status"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
