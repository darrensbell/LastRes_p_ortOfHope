import React from "react";
import * as RRD from "react-router-dom";
import { Home, LayoutDashboard, Settings, Sparkles } from "lucide-react";

const { Link, useLocation } = RRD as any;

const MobileNav: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-lg border-t border-white/10 z-50 pb-safe">
      <div className="flex justify-around items-center h-16 px-2">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive("/") && location.pathname === "/" ? "text-indigo-400" : "text-slate-500"}`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">Home</span>
        </Link>
        <Link
          to="/dashboard"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive("/dashboard") ? "text-indigo-400" : "text-slate-500"}`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] font-medium">Dash</span>
        </Link>
        <Link
          to="/ai-suite"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive("/ai-suite") ? "text-indigo-400" : "text-slate-500"}`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] font-medium">AI</span>
        </Link>
        <Link
          to="/shows"
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive("/shows") ? "text-indigo-400" : "text-slate-500"}`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-medium">Shows</span>
        </Link>
      </div>
    </div>
  );
};

export default MobileNav;
