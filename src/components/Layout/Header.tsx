import React, { useState } from "react";
import {
  Search,
  Command,
  UploadCloud,
  LayoutDashboard,
  Sparkles,
  Settings,
  Home,
  LineChart,
} from "lucide-react";
import * as RRD from "react-router-dom";
import IngestionModal from "../Modals/IngestionModal";
import { requestCache } from "../../services/requestCache";

const { useNavigate, Link, useLocation } = RRD as any;

interface HeaderProps {
  centerContent?: React.ReactNode;
  rightActions?: React.ReactNode;
  onDataUpdate?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  centerContent,
  rightActions,
  onDataUpdate,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isIngestOpen, setIsIngestOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/event/${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleIngestionComplete = () => {
    requestCache.clear();
    window.dispatchEvent(new Event("sales-data-updated"));
    if (onDataUpdate) onDataUpdate();
  };

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const NavLink = ({ to, label, icon: Icon }: any) => (
    <Link
      to={to}
      className={`
        flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all
        ${
          isActive(to)
            ? "bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]"
            : "text-slate-400 hover:text-white hover:bg-white/5"
        }
      `}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden xl:inline">{label}</span>
    </Link>
  );

  return (
    <>
      <header className="h-16 bg-[#0B0F19] border-b border-white/10 flex items-center justify-between px-6 flex-none z-40 sticky top-0 print:hidden gap-6 shadow-md">
        {/* LEFT: Branding & Main Nav */}
        <div className="flex items-center gap-8 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-2 overflow-hidden group"
          >
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(99,102,241,0.5)] group-hover:scale-105 transition-transform">
              <span className="font-black text-white text-lg">T</span>
            </div>
            <span className="font-bold text-white tracking-tight text-lg hidden md:block">
              Theatre<span className="text-red-500">TRACK</span>
            </span>
          </Link>

          {/* RESTORED TOP MENU */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" label="Overview" icon={Home} />
            <NavLink to="/dashboard" label="Dashboard" icon={LayoutDashboard} />
            <NavLink to="/shows" label="Inventory" icon={Settings} />
            <div className="w-px h-6 bg-white/10 mx-2"></div>
            <NavLink to="/ai-suite" label="AI Analyst" icon={Sparkles} />
            <NavLink
              to="/ai-forecasting"
              label="Forecasting"
              icon={LineChart}
            />
          </nav>
        </div>

        {/* RIGHT: Controls, Search & Actions */}
        <div className="flex items-center justify-end gap-4 flex-1 min-w-0">
          {centerContent && (
            <div className="hidden lg:flex items-center flex-shrink min-w-0">
              {centerContent}
            </div>
          )}

          {/* Global Search */}
          <form
            onSubmit={handleGlobalSearch}
            className="relative hidden 2xl:block group w-64 shrink-0"
          >
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to event..."
              className="w-full bg-[#151A29] border border-white/10 rounded-lg py-1.5 pl-9 pr-10 text-sm font-medium text-slate-200 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 shadow-inner"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <div className="flex items-center gap-0.5 text-[10px] font-bold text-slate-600 px-1.5 py-0.5 rounded border border-white/5 bg-white/5">
                <Command className="w-3 h-3" /> K
              </div>
            </div>
          </form>

          <button
            onClick={() => setIsIngestOpen(true)}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#1A2033] text-slate-300 border border-white/10 hover:bg-slate-700 hover:text-white rounded-lg text-xs font-bold transition-colors shrink-0"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>

          {rightActions && (
            <div className="flex items-center gap-2 shrink-0 border-l border-white/10 pl-4">
              {rightActions}
            </div>
          )}
        </div>
      </header>

      <IngestionModal
        isOpen={isIngestOpen}
        onClose={() => setIsIngestOpen(false)}
        onIngestionComplete={handleIngestionComplete}
      />
    </>
  );
};

export default Header;
