import React, { useState, useEffect } from "react";
import {
  BrainCircuit,
  Play,
  CheckCircle2,
  BarChart3,
  Clock,
  Zap,
  FileText,
  Loader2,
  Database,
  AlertCircle,
  Activity,
  Search,
} from "lucide-react";
import { CortexEngine } from "../../../ai/cortex/engine";
import { generateCortexReport } from "../../../ai/cortex/analyst";
import { LearningResult, CortexPattern } from "../../../ai/cortex/types";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { THEME_COLORS } from "../../../utils/theme";
import ReactMarkdown from "react-markdown";

// --- COMPONENTS ---

const SynapseMonitor: React.FC<{
  isRunning: boolean;
  status: string;
  count: number;
}> = ({ isRunning, status, count }) => {
  if (!isRunning && count === 0) return null;

  return (
    <div className="bg-slate-950 border-t border-indigo-500/30 p-4 animate-in slide-in-from-bottom-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono font-bold uppercase tracking-wider">
          <Activity className="w-4 h-4 animate-pulse" />
          Synapse Monitor Active
        </div>
        <span className="text-xs text-slate-500 font-mono">
          {count.toLocaleString()} rows processed
        </span>
      </div>
      <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden mb-2">
        <div
          className="h-full bg-indigo-500 transition-all duration-300 ease-out"
          style={{
            width: `${Math.min(100, Math.max(5, (count / 5000) * 100))}%`,
          }} // Mock progress for visual feedback
        ></div>
      </div>
      <div className="text-xs text-slate-400 font-mono truncate">
        {">"} {status}
      </div>
    </div>
  );
};

const CortexManager: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [processedCount, setProcessedCount] = useState(0);
  const [results, setResults] = useState<LearningResult[]>([]);

  // Persistence State
  const [savedPatterns, setSavedPatterns] = useState<CortexPattern[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Report State
  const [report, setReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Load existing memory on mount
  useEffect(() => {
    loadMemory();
  }, []);

  const loadMemory = async () => {
    try {
      const patterns = await CortexEngine.getSavedPatterns();
      setSavedPatterns(patterns);

      if (patterns.length > 0) {
        const sorted = [...patterns].sort(
          (a, b) =>
            new Date(b.last_updated || 0).getTime() -
            new Date(a.last_updated || 0).getTime(),
        );
        if (sorted[0].last_updated) {
          setLastUpdated(new Date(sorted[0].last_updated));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunLearning = async () => {
    setIsRunning(true);
    setProcessedCount(0);
    setResults([]);
    setReport(null);

    try {
      const res = await CortexEngine.runLearningCycle(
        undefined,
        (msg, count) => {
          setStatusMsg(msg);
          if (count) setProcessedCount(count);
        },
      );
      setResults(res);
      await loadMemory();
    } catch (e) {
      console.error(e);
      setStatusMsg("Critical System Error during learning cycle.");
    } finally {
      setIsRunning(false);
      setStatusMsg("");
    }
  };

  const handleGenerateReport = async () => {
    if (savedPatterns.length === 0) return;
    setIsGeneratingReport(true);
    try {
      const text = await generateCortexReport(savedPatterns);
      setReport(text);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Helper to render visual patterns based on code
  const renderPatternVisual = (pattern: CortexPattern) => {
    const data = pattern.pattern_data;
    if (!data) return null;

    // A. SEASONALITY HEATMAP (Bar Chart)
    if (pattern.pattern_code.includes("SEASON")) {
      const chartData = Object.entries(data).map(([k, v]) => ({
        name: new Date(0, parseInt(k)).toLocaleString("default", {
          month: "short",
        }),
        value: v,
      }));

      return (
        <div className="h-32 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData as any}>
              <Bar
                dataKey="value"
                fill={THEME_COLORS.secondary}
                radius={[2, 2, 0, 0]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  fontSize: "10px",
                }}
                itemStyle={{ color: "#cbd5e1" }}
                cursor={{ fill: "rgba(255,255,255,0.05)" }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    }

    // B. DAY-OF-WEEK RADAR
    if (pattern.pattern_code.includes("TIME_PREF")) {
      const chartData = Object.entries(data.distribution || {}).map(
        ([k, v]) => ({ subject: k, A: v }),
      );

      return (
        <div className="h-32 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: "#94a3b8", fontSize: 10 }}
              />
              <Radar
                name="Show Time"
                dataKey="A"
                stroke={THEME_COLORS.primary}
                fill={THEME_COLORS.primary}
                fillOpacity={0.4}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  fontSize: "10px",
                }}
                itemStyle={{ color: "#cbd5e1" }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      );
    }

    // C. LIFECYCLE CURVE (Area Chart)
    if (pattern.pattern_code === "LIFE_13_CURVE" && data.shape) {
      // Reverse generic buckets to simulate timeline: On-Sale (90+) -> Show (0-7)
      // Original keys: "90+ Days", "60-90 Days"...
      // We want X axis to flow Left (Launch) to Right (Show)
      // So 90+ is Left.
      const chartData = (data.shape as any[]).map((d) => ({
        name: d.bucket.split(" ")[0], // "90+"
        pct: d.pct * 100,
      }));

      return (
        <div className="h-32 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCurve" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={THEME_COLORS.accent}
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="95%"
                    stopColor={THEME_COLORS.accent}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  fontSize: "10px",
                }}
                itemStyle={{ color: "#cbd5e1" }}
              />
              <Area
                type="monotone"
                dataKey="pct"
                stroke={THEME_COLORS.accent}
                fillOpacity={1}
                fill="url(#colorCurve)"
              />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex justify-between text-[9px] text-slate-500 px-1">
            <span>Launch</span>
            <span>Show</span>
          </div>
        </div>
      );
    }

    // D. Standard Multipliers / Ratios
    if (
      data.multiplier ||
      data.decay_rate ||
      data.launch_share_pct ||
      data.late_sales_ratio ||
      data.solo_pct
    ) {
      const val =
        data.multiplier ||
        data.decay_rate ||
        data.launch_share_pct ||
        data.late_sales_ratio ||
        data.solo_pct;
      const label = Object.keys(data)[0].replace(/_/g, " ");
      return (
        <div className="mt-2 flex items-center justify-between bg-slate-900/50 p-2 rounded">
          <span className="text-[10px] text-slate-500 uppercase">{label}</span>
          <span className="text-sm font-mono font-bold text-emerald-400">
            {typeof val === "number" ? val.toFixed(2) : val}x
          </span>
        </div>
      );
    }

    // Fallback JSON
    return (
      <div className="text-[9px] font-mono text-slate-500 mt-2 truncate bg-slate-950 p-1.5 rounded border border-white/5">
        {JSON.stringify(data).substring(0, 50)}
        {JSON.stringify(data).length > 50 ? "..." : ""}
      </div>
    );
  };

  const getIconForCode = (code: string) => {
    if (code.startsWith("TEMP"))
      return <Clock className="w-4 h-4 text-blue-400" />;
    if (code.startsWith("REV"))
      return <BarChart3 className="w-4 h-4 text-emerald-400" />;
    if (code.startsWith("LIFE"))
      return <Zap className="w-4 h-4 text-amber-400" />;
    return <BrainCircuit className="w-4 h-4 text-fuchsia-400" />;
  };

  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl overflow-hidden mt-8 shadow-2xl">
      {/* HEADER */}
      <div className="p-6 border-b border-white/5 flex flex-col xl:flex-row items-center justify-between gap-6 bg-gradient-to-r from-slate-900 to-indigo-950/30">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-xl text-fuchsia-400 shadow-[0_0_15px_rgba(232,121,249,0.1)]">
            <BrainCircuit
              className={`w-8 h-8 ${isRunning ? "animate-pulse" : ""}`}
            />
          </div>
          <div>
            <h2 className="text-xl font-black text-white tracking-tight">
              The Cortex™ Visual Learning Lab
            </h2>
            <div className="flex items-center gap-3 mt-1">
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${savedPatterns.length > 0 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-slate-800 border-white/10 text-slate-500"}`}
              >
                {savedPatterns.length > 0 ? "SYSTEM ONLINE" : "AWAITING DATA"}
              </span>
              {lastUpdated && (
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Last Cycle:{" "}
                  {lastUpdated.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-3 w-full xl:w-auto">
          {savedPatterns.length > 0 && (
            <button
              onClick={handleGenerateReport}
              disabled={isRunning || isGeneratingReport}
              className="flex-1 xl:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg transition-all disabled:opacity-50"
            >
              {isGeneratingReport ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              {isGeneratingReport ? "Producer Analyzing..." : "Producer Brief"}
            </button>
          )}

          <button
            onClick={handleRunLearning}
            disabled={isRunning}
            className="flex-1 xl:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold rounded-lg transition-all disabled:opacity-50 shadow-lg shadow-fuchsia-900/20 hover:scale-105 active:scale-95"
          >
            {isRunning ? (
              <Database className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {isRunning ? "Running Deep Scan..." : "Run Learning Cycle"}
          </button>
        </div>
      </div>

      <SynapseMonitor
        isRunning={isRunning}
        status={statusMsg}
        count={processedCount}
      />

      {/* EDUCATIONAL REPORT */}
      {report && (
        <div className="p-8 bg-slate-800/30 border-b border-white/5 animate-in fade-in slide-in-from-top-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 mb-6 text-fuchsia-400 font-bold uppercase tracking-widest text-xs">
              <FileText className="w-4 h-4" /> Strategic Producer Brief
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-slate-300">
              <ReactMarkdown>{report}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}

      {/* PATTERN GRID */}
      <div className="p-6 bg-slate-950/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            Active Neural Patterns
          </h3>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded-full">
            {savedPatterns.length} Patterns Stored
          </span>
        </div>

        {savedPatterns.length === 0 && !isRunning ? (
          <div className="py-12 text-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No patterns found in memory.</p>
            <p className="text-xs mt-1">
              Run a learning cycle to initialize the Cortex.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {savedPatterns.map((pt, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900 border border-white/5 hover:border-indigo-500/30 transition-colors group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-slate-800 group-hover:bg-slate-700 transition-colors">
                      {getIconForCode(pt.pattern_code)}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase">
                        {pt.pattern_code.split("_")[0]}
                      </div>
                      <div className="text-xs font-bold text-slate-200">
                        {pt.pattern_code.split("_").slice(2).join(" ")}
                      </div>
                    </div>
                  </div>
                  <div
                    className="text-[9px] font-mono text-slate-600"
                    title="Records analyzed"
                  >
                    n={pt.sample_size.toLocaleString()}
                  </div>
                </div>

                {renderPatternVisual(pt)}

                <div className="mt-3 flex items-center justify-between pt-3 border-t border-white/5">
                  <div className="text-[10px] text-slate-500">Confidence</div>
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500"
                        style={{
                          width: `${(pt.confidence_score || 0) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-500">
                      {Math.round((pt.confidence_score || 0) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CortexManager;
