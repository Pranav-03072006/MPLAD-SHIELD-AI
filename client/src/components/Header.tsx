import React, { useState, useRef, useEffect } from "react";
import { Search, Bell, ShieldCheck, Database, AlertTriangle, ShieldAlert, CheckCheck, ExternalLink, X, Sun, Moon } from "lucide-react";
import { Project } from "../types";
import { NavTab } from "./Sidebar";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalProjectsCount: number;
  criticalCount: number;
  projects?: Project[];
  onSelectProject?: (proj: Project) => void;
  onNavigateTab?: (tab: NavTab) => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  totalProjectsCount,
  criticalCount,
  projects = [],
  onSelectProject,
  onNavigateTab,
  isDarkMode = true,
  onToggleTheme,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter high-risk projects for notifications
  const notificationProjects = projects
    .filter((p) => (p.riskScore?.overallScore ?? 0) >= 60 || (p.anomalies && p.anomalies.length > 0))
    .slice(0, 10);

  const unreadCount = notificationProjects.filter(p => !readNotificationIds.includes(p.id)).length;
  const badgeCount = unreadCount > 0 ? unreadCount : criticalCount;

  const handleMarkAllRead = () => {
    setReadNotificationIds(notificationProjects.map((p) => p.id));
  };

  const handleNotificationClick = (proj: Project) => {
    if (!readNotificationIds.includes(proj.id)) {
      setReadNotificationIds((prev) => [...prev, proj.id]);
    }
    if (onSelectProject) {
      onSelectProject(proj);
    }
    setIsOpen(false);
  };

  return (
    <header className="h-16 bg-slate-900/90 border-b border-slate-800 backdrop-blur sticky top-0 z-20 flex items-center justify-between px-6">
      {/* Search Input */}
      <div className="flex items-center gap-3 w-96">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by project code, contractor, district, or keyword..."
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950 border border-slate-700/80 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
          />
        </div>
      </div>

      {/* Top Banner Pills & Actions */}
      <div className="flex items-center gap-4">
        {/* Demo Data Disclaimer Pill */}
        <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3 py-1 rounded-full text-[11px] font-semibold">
          <Database className="w-3.5 h-3.5" />
          <span>DEMO / SIMULATED DATA</span>
        </div>

        {/* System Active Badge */}
        <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg text-xs font-semibold text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>{totalProjectsCount} Projects Monitored</span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            title="Notifications & Alerts"
            aria-label="Toggle notifications menu"
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition relative ${
              isOpen
                ? "bg-slate-700 border-emerald-500/50 text-emerald-400 shadow-md shadow-emerald-950/40"
                : "bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-750"
            }`}
          >
            <Bell className="w-4 h-4" />
            {badgeCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center animate-bounce shadow-sm shadow-red-950">
                {badgeCount}
              </span>
            )}
          </button>

          {/* Dropdown Popover */}
          {isOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-black/80 z-50 overflow-hidden text-slate-200 animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Dropdown Header */}
              <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white tracking-wide uppercase">
                    Risk Notifications
                  </h3>
                  {badgeCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                      {badgeCount} New
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {notificationProjects.length > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition"
                      title="Mark all as read"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Read All</span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-slate-800 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Notification List */}
              <div className="max-h-80 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                {notificationProjects.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs px-4">
                    <ShieldCheck className="w-8 h-8 text-emerald-400/50 mx-auto mb-2" />
                    <p className="font-semibold text-slate-300">All Systems Nominal</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      No high-risk anomaly alerts detected in monitored projects.
                    </p>
                  </div>
                ) : (
                  notificationProjects.map((p) => {
                    const isRead = readNotificationIds.includes(p.id);
                    const isCritical = (p.riskScore?.overallScore ?? 0) >= 81;
                    const topAnomaly =
                      p.anomalies && p.anomalies.length > 0
                        ? p.anomalies[0].title
                        : "High Risk Score Detected";

                    return (
                      <div
                        key={p.id}
                        onClick={() => handleNotificationClick(p)}
                        className={`p-3 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                          isRead
                            ? "bg-slate-900/40 border-slate-800/60 opacity-70 hover:opacity-100 hover:bg-slate-800/50"
                            : isCritical
                            ? "bg-red-950/20 border-red-500/30 hover:bg-red-950/40"
                            : "bg-slate-800/50 border-amber-500/30 hover:bg-slate-800"
                        }`}
                      >
                        <div
                          className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                            isCritical
                              ? "bg-red-500/20 text-red-400 border border-red-500/30"
                              : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {isCritical ? (
                            <ShieldAlert className="w-4 h-4 animate-pulse" />
                          ) : (
                            <AlertTriangle className="w-4 h-4" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-xs font-bold text-slate-200 truncate">
                              {p.projectCode} · {p.name}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                                isCritical
                                  ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                  : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              }`}
                            >
                              Risk {p.riskScore?.overallScore}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 line-clamp-1">
                            {topAnomaly}
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 pt-1 border-t border-slate-800/40">
                            <span>{p.district}</span>
                            <span className="text-emerald-400 hover:underline flex items-center gap-0.5 font-medium">
                              Inspect Project <ExternalLink className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Dropdown Footer */}
              {onNavigateTab && (
                <div className="p-2.5 border-t border-slate-800 bg-slate-950/90 text-center">
                  <button
                    onClick={() => {
                      onNavigateTab("investigation-queue");
                      setIsOpen(false);
                    }}
                    className="w-full py-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition flex items-center justify-center gap-1.5"
                  >
                    <span>View AI Priority Queue</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Theme Toggle Button (White / Black Mode) */}
        {onToggleTheme && (
          <button
            onClick={onToggleTheme}
            title={isDarkMode ? "Switch to Light (White) Theme" : "Switch to Dark (Black) Theme"}
            aria-label="Toggle Theme Mode"
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition active:scale-95 ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700"
                : "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200"
            }`}
          >
            {isDarkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden md:inline">Dark Mode</span>
              </>
            )}
          </button>
        )}

        {/* User Identity */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 flex items-center justify-center text-xs font-bold">
            AU
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-bold text-slate-200">Senior Audit Officer</p>
            <p className="text-[10px] text-slate-400">MPLAD Oversight Cell</p>
          </div>
        </div>
      </div>
    </header>
  );
};

