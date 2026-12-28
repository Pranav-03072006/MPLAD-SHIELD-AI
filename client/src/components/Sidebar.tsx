import React from "react";
import {
  LayoutDashboard,
  ShieldAlert,
  ListFilter,
  Users,
  MapPin,
  GitCompare,
  Bot,
  Sliders,
  FileText,
  UploadCloud,
  Settings,
  Building,
} from "lucide-react";

export type NavTab =
  | "dashboard"
  | "projects"
  | "risk-analysis"
  | "investigation-queue"
  | "contractors"
  | "anomaly-map"
  | "project-compare"
  | "copilot"
  | "what-if"
  | "reports"
  | "data-import"
  | "settings";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  criticalCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  criticalCount,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "dashboard", label: "Executive Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "projects", label: "All Projects Registry", icon: <Building className="w-4 h-4" /> },
    {
      id: "investigation-queue",
      label: "AI Priority Queue",
      icon: <ShieldAlert className="w-4 h-4 text-red-400" />,
      badge: criticalCount,
    },
    { id: "risk-analysis", label: "Explainable AI Risk", icon: <ListFilter className="w-4 h-4" /> },
    { id: "contractors", label: "Contractor Network", icon: <Users className="w-4 h-4" /> },
    { id: "anomaly-map", label: "Geo Anomaly Map", icon: <MapPin className="w-4 h-4" /> },
    { id: "project-compare", label: "Peer Cost Compare", icon: <GitCompare className="w-4 h-4" /> },
    { id: "what-if", label: "What-If Simulator", icon: <Sliders className="w-4 h-4 text-emerald-400" /> },
    { id: "copilot", label: "AI Investigation Copilot", icon: <Bot className="w-4 h-4 text-blue-400" /> },
    { id: "reports", label: "Investigation Reports", icon: <FileText className="w-4 h-4" /> },
    { id: "data-import", label: "CSV Data Import", icon: <UploadCloud className="w-4 h-4" /> },
    { id: "settings", label: "Governance Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-950/60">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-emerald-900/30 border border-emerald-400/30">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-sm font-black text-white tracking-wider uppercase flex items-center gap-1.5">
            MPLAD-SHIELD
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
              AI
            </span>
          </h1>
          <p className="text-[10px] text-slate-400 font-medium">Command Center</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
        <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
          Audit & Investigation
        </div>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 shadow-md shadow-emerald-950/50"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={isActive ? "text-emerald-400" : "text-slate-400"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/80">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            AI Engine Online
          </span>
          <span className="text-[10px] font-mono text-slate-500">v2.4.0</span>
        </div>
      </div>
    </aside>
  );
};
