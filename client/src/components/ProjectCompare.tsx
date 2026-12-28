import React, { useState } from "react";
import { GitCompare, ArrowUpRight, ArrowDownRight, Layers, MapPin, Building } from "lucide-react";
import { Project } from "../types";
import { formatINR } from "../utils/formatters";

interface ProjectCompareProps {
  currentProject: Project;
  allProjects: Project[];
}

type CompareMode = "category" | "district" | "all";

export const ProjectCompare: React.FC<ProjectCompareProps> = ({
  currentProject: initialProject,
  allProjects,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProject?.id || (allProjects.length > 0 ? allProjects[0].id : "")
  );
  const [compareMode, setCompareMode] = useState<CompareMode>("category");

  const currentProject =
    allProjects.find((p) => p.id === selectedProjectId) || initialProject || allProjects[0];

  if (!currentProject) {
    return (
      <div className="p-8 text-center text-slate-400">
        No project data available for comparison.
      </div>
    );
  }

  // Filter peers based on selected compareMode
  const peerProjects = allProjects.filter((p) => {
    if (p.id === currentProject.id) return false;
    if (compareMode === "category") return p.workType === currentProject.workType;
    if (compareMode === "district") return p.district === currentProject.district;
    return true;
  }).slice(0, 15);

  const avgCost =
    peerProjects.length > 0
      ? peerProjects.reduce((acc, p) => acc + p.sanctionedAmountLakhs, 0) /
        peerProjects.length
      : currentProject.sanctionedAmountLakhs;

  const avgPhysical =
    peerProjects.length > 0
      ? peerProjects.reduce((acc, p) => acc + p.physicalProgress, 0) /
        peerProjects.length
      : currentProject.physicalProgress;

  const avgFinancial =
    peerProjects.length > 0
      ? peerProjects.reduce((acc, p) => acc + p.financialProgress, 0) /
        peerProjects.length
      : currentProject.financialProgress;

  const costVariance =
    avgCost > 0
      ? ((currentProject.sanctionedAmountLakhs - avgCost) / avgCost) * 100
      : 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-emerald-400" />
            Peer Group Project Cost & Progress Comparison
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare budget allocation, physical ground progress, and financial disbursement against peer works.
          </p>
        </div>

        {/* Project Selector & Mode Filter */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switcher */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center gap-1 text-xs">
            <button
              onClick={() => setCompareMode("category")}
              className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                compareMode === "category"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Category Peers
            </button>
            <button
              onClick={() => setCompareMode("district")}
              className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                compareMode === "district"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              District Peers
            </button>
            <button
              onClick={() => setCompareMode("all")}
              className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                compareMode === "all"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              All Projects
            </button>
          </div>

          {/* Project Dropdown */}
          <div className="flex items-center gap-2">
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-emerald-500 max-w-xs cursor-pointer"
            >
              {allProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectCode} — {p.name} ({p.workType})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Selected Target Project Summary Banner */}
      <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/40 flex flex-wrap items-center justify-between gap-4 shadow-lg shadow-emerald-950/20">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold uppercase">
              TARGET PROJECT
            </span>
            <span className="font-mono text-xs font-bold text-emerald-400">
              {currentProject.projectCode}
            </span>
            <span className="text-xs font-bold text-white">{currentProject.name}</span>
          </div>
          <p className="text-[11px] text-slate-400">
            District: <strong className="text-slate-200">{currentProject.district}</strong> | Category: <strong className="text-slate-200">{currentProject.workType}</strong> | Contractor: <strong className="text-slate-200">{currentProject.contractorName}</strong>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Sanctioned Cost</span>
            <span className="text-sm font-black text-emerald-400">{formatINR(currentProject.sanctionedAmountLakhs)}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Physical Progress</span>
            <span className="text-sm font-black text-emerald-400">{currentProject.physicalProgress}%</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Financial Release</span>
            <span className="text-sm font-black text-amber-400">{currentProject.financialProgress}%</span>
          </div>
        </div>
      </div>

      {/* Peer Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">
            Cost Variance vs Peer Avg
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-lg font-black text-white">
              {formatINR(currentProject.sanctionedAmountLakhs)}
            </span>
            <span
              className={`text-xs font-bold flex items-center ${
                costVariance > 20
                  ? "text-red-400"
                  : costVariance > 0
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}
            >
              {costVariance >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              {costVariance >= 0 ? `+${costVariance.toFixed(1)}%` : `${costVariance.toFixed(1)}%`}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Peer Group Avg: {formatINR(avgCost)}
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">
            Physical Progress vs Peer Avg
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-black text-emerald-400">
              {currentProject.physicalProgress}%
            </span>
            <span className="text-xs text-slate-400">
              (Peer Avg: {avgPhysical.toFixed(0)}%)
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Difference: {currentProject.physicalProgress >= avgPhysical ? "+" : ""}{(currentProject.physicalProgress - avgPhysical).toFixed(0)}%
          </span>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">
            Financial Release Gap
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-black text-amber-400">
              +{currentProject.financialProgress - currentProject.physicalProgress}% Mismatch
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Peer Avg Gap: +{(avgFinancial - avgPhysical).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Comparison List with Progress Bars */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Detailed Comparison List ({peerProjects.length + 1} Monitored Works)
          </h4>
          <span className="text-[11px] text-slate-400">
            Showing physical ground completion vs financial funds released
          </span>
        </div>

        {/* Target Project Card */}
        <div className="bg-slate-950 p-4 rounded-xl border-2 border-emerald-500/50 space-y-3 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[10px] uppercase">
                TARGET PROJECT
              </span>
              <span className="text-white font-bold">{currentProject.projectCode}</span>
              <span className="text-slate-200 font-semibold">{currentProject.name}</span>
              <span className="text-slate-400 text-[11px]">({currentProject.district})</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-extrabold text-emerald-400 text-sm">
                {formatINR(currentProject.sanctionedAmountLakhs)}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
                Risk Score {currentProject.riskScore?.overallScore}
              </span>
            </div>
          </div>

          {/* Target Physical & Financial Progress Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-emerald-400">Physical Ground Progress</span>
                <span className="text-emerald-300">{currentProject.physicalProgress}%</span>
              </div>
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all"
                  style={{ width: `${currentProject.physicalProgress}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-amber-400">Financial Funds Released</span>
                <span className="text-amber-300">{currentProject.financialProgress}%</span>
              </div>
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full transition-all"
                  style={{ width: `${currentProject.financialProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Peer Projects Cards */}
        {peerProjects.length === 0 ? (
          <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 text-center text-slate-400 text-xs">
            No other peer projects found for current filter mode.
          </div>
        ) : (
          peerProjects.map((peer) => {
            const peerCostVariance = avgCost > 0 ? ((peer.sanctionedAmountLakhs - avgCost) / avgCost) * 100 : 0;
            return (
              <div
                key={peer.id}
                className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-3 hover:border-slate-700 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-slate-400 text-[11px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {peer.projectCode}
                    </span>
                    <span className="text-slate-200 font-semibold">{peer.name}</span>
                    <span className="text-slate-400 text-[11px]">({peer.district})</span>
                    <span className="text-slate-500 text-[10px]">• {peer.workType}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-bold text-slate-200">
                      {formatINR(peer.sanctionedAmountLakhs)}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        peerCostVariance > 15
                          ? "bg-red-500/20 text-red-400 border border-red-500/30"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {peerCostVariance >= 0 ? `+${peerCostVariance.toFixed(0)}%` : `${peerCostVariance.toFixed(0)}%`}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                      Risk {peer.riskScore?.overallScore}
                    </span>
                  </div>
                </div>

                {/* Peer Physical & Financial Progress Bars */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Physical Progress</span>
                      <span className="text-emerald-400 font-bold">{peer.physicalProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800/60">
                      <div
                        className="h-full bg-emerald-500/80 rounded-full"
                        style={{ width: `${peer.physicalProgress}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">Financial Released</span>
                      <span className="text-amber-400 font-bold">{peer.financialProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800/60">
                      <div
                        className="h-full bg-amber-500/80 rounded-full"
                        style={{ width: `${peer.financialProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};


