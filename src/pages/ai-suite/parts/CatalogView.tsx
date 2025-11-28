import React from "react";
import {
  Lock,
  Sparkles,
  TrendingUp,
  Users,
  Settings,
  Activity,
  FileSignature,
  Eye,
  BrainCircuit,
  LineChart,
} from "lucide-react";
import Header from "../../../components/Layout/Header";
import Footer from "../../../components/Layout/Footer";
import * as RRD from "react-router-dom";
import { AIModuleDefinition } from "../../../services/ai/registry";
import CortexManager from "./CortexManager";

// Fix for environment where react-router-dom types are missing or mismatched
const { Link } = RRD as any;

interface Props {
  modules: AIModuleDefinition[];
  onAuthorize: (code: string) => void;
  onView: (code: string) => void;
  onOpenAnalysis: () => void;
}

const CategoryIcon: React.FC<{ category: string }> = ({ category }) => {
  switch (category) {
    case "REVENUE":
      return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    case "AUDIENCE":
      return <Users className="w-4 h-4 text-purple-500" />;
    case "OPERATIONS":
      return <Settings className="w-4 h-4 text-slate-500" />;
    case "STRATEGY":
      return <Activity className="w-4 h-4 text-blue-500" />;
    default:
      return <Sparkles className="w-4 h-4 text-gray-400" />;
  }
};

const CatalogView: React.FC<Props> = ({
  modules,
  onAuthorize,
  onView,
  onOpenAnalysis,
}) => {
  const [filter, setFilter] = React.useState("ALL");

  const filteredModules =
    filter === "ALL" ? modules : modules.filter((m) => m.category === filter);

  const HeaderContent = (
    <div className="flex items-center gap-4">
      <div className="flex bg-slate-800/50 p-1 rounded-lg">
        {["ALL", "REVENUE", "AUDIENCE", "STRATEGY", "OPERATIONS"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
              filter === cat
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:text-white hover:bg-slate-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );

  const RightActions = (
    <div className="flex items-center gap-3">
      <Link
        to="/ai-forecasting"
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-lg transition-colors"
      >
        <LineChart className="w-4 h-4 text-pink-500" />
        Forecasting Tool
      </Link>
      <button
        onClick={onOpenAnalysis}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-lg transition-all group"
      >
        <BrainCircuit className="w-4 h-4" />
        <span className="hidden md:inline">Custom Analysis</span>
      </button>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-slate-900 font-sans">
      <Header centerContent={HeaderContent} rightActions={RightActions} />

      <main className="flex-1 overflow-y-auto scroll-smooth">
        {/* Hero Section */}
        <div className="bg-slate-800/20 py-12 px-6 border-b border-white/5">
          <div className="max-w-6xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-4">
              <FileSignature className="w-3 h-3" />
              <span>EXECUTIVE APPROVAL PROTOCOL</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
              AI Data Suite: Executive Console
            </h1>
            <p className="text-base text-slate-400 max-w-2xl mx-auto leading-relaxed mb-8">
              Authorize specific intelligence modules below. Once active, view
              the underlying report and real-time data analysis.
            </p>

            <div className="flex justify-center gap-4">
              <Link
                to="/ai-forecasting"
                className="flex items-center gap-3 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg rounded-xl transition-all hover:scale-105"
              >
                <LineChart className="w-6 h-6 text-pink-500" />
                <span>Open Forecaster</span>
              </Link>
              <button
                onClick={onOpenAnalysis}
                className="flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg rounded-xl shadow-lg transition-all hover:scale-105 group"
              >
                <BrainCircuit className="w-6 h-6 text-indigo-100" />
                <span>Launch Deep Analysis</span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto px-6 py-8">
          {/* CORTEX MANAGER INJECTION */}
          <CortexManager />

          {/* Catalog Grid */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredModules.map((module) => {
              const isProposed = module.status === "PROPOSED";
              const isActive = module.status === "ACTIVE";

              return (
                <div
                  key={module.code}
                  className={`relative group bg-white/[0.02] rounded-xl transition-all duration-300 flex flex-col
                    ${isActive ? "bg-slate-800/50" : "hover:bg-slate-800/30"}
                  `}
                >
                  {/* Header Badge */}
                  <div className="px-6 pt-6 pb-2 flex justify-between items-start">
                    <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500">
                      <CategoryIcon category={module.category} />
                      <span>{module.category}</span>
                    </div>
                    <div
                      className={`text-[10px] font-mono px-2 py-0.5 rounded
                       ${
                         module.complexity === "HIGH"
                           ? "text-red-400 bg-red-500/10"
                           : module.complexity === "MED"
                             ? "text-amber-400 bg-amber-500/10"
                             : "text-emerald-400 bg-emerald-500/10"
                       }
                    `}
                    >
                      {module.complexity}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="px-6 py-2 flex-1">
                    <h3 className="text-lg font-bold text-slate-100 mb-2 group-hover:text-indigo-300 transition-colors">
                      {module.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {module.description}
                    </p>
                  </div>

                  {/* Status Footer */}
                  <div className="px-6 py-6 mt-auto">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-600">
                        {module.code}
                      </span>

                      {isProposed ? (
                        <button
                          onClick={() => onAuthorize(module.code)}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
                        >
                          <FileSignature className="w-3 h-3" />
                          APPROVE
                        </button>
                      ) : isActive ? (
                        <button
                          onClick={() => onView(module.code)}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer animate-in fade-in"
                        >
                          <Eye className="w-3 h-3" />
                          VIEW REPORT
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-700 text-slate-500 text-xs font-bold">
                          <Lock className="w-3 h-3" />
                          LOCKED
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CatalogView;
