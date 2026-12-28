import React, { useState } from "react";
import { ShieldAlert, Filter, Eye, ArrowUpDown, ChevronRight } from "lucide-react";
import { Project, RiskLevel } from "../types";
import { formatINR, getRiskBadgeClass, getStatusBadgeClass } from "../utils/formatters";

interface PriorityQueueProps {
  projects: Project[];
  onSelectProject: (proj: Project) => void;
}

export const PriorityQueue: React.FC<PriorityQueueProps> = ({
  projects,
  onSelectProject,
}) => {
  const [filterLevel, setFilterLevel] = useState<string>("ALL");
  const [filterDistrict, setFilterDistrict] = useState<string>("ALL");

  // Extract unique districts
  const districts = Array.from(new Set(projects.map((p) => p.district))).sort();

  // Filter projects
  let filtered = projects.filter((p) => {
    if (filterLevel !== "ALL" && p.riskScore.level !== filterLevel) return false;
    if (filterDistrict !== "ALL" && p.district !== filterDistrict) return false;
    return true;
  });

  // Sort by priority rank formula: Score * 0.6 + (ExpRatio * 20) + (AnomCount * 5)
  filtered.sort((a, b) => {
    const scoreA =
      a.riskScore.overallScore * 0.6 +
      (a.sanctionedAmountLakhs / 10) * 0.2 +
      a.anomalies.length * 4;
    const scoreB =
      b.riskScore.overallScore * 0.6 +
      (b.sanctionedAmountLakhs / 10) * 0.2 +
      b.anomalies.length * 4;
    return scoreB - scoreA;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div>
          <h2 className="text-xl font-black text-white tracking-wide flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-red-400" />
            AI Investigation Priority Queue
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic algorithmic ranking combining Risk Score, Financial Outlay, Anomaly Signal Count & Severity.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs font-semibold">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical (81–100)</option>
              <option value="HIGH">High (61–80)</option>
              <option value="MEDIUM">Medium (31–60)</option>
              <option value="LOW">Low (0–30)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs font-semibold">
            <select
              value={filterDistrict}
              onChange={(e) => setFilterDistrict(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Priority Queue List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
            No projects match the selected filter criteria.
          </div>
        ) : (
          filtered.map((p, index) => {
            return (
              <div
                key={p.id}
                onClick={() => onSelectProject(p)}
                className="bg-slate-900/90 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 p-4 rounded-2xl shadow-lg transition group cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Priority Rank & Details */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-mono font-black text-slate-300 text-sm shrink-0">
                    #{index + 1}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-emerald-400 font-bold">
                        {p.projectCode}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-xs text-slate-300 font-medium">
                        {p.district}, {p.state}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-xs text-slate-400">{p.workType}</span>
                    </div>

                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition">
                      {p.name}
                    </h3>

                    {/* Primary Anomaly Reason Summary */}
                    {p.anomalies.length > 0 && (
                      <p className="text-xs text-amber-300 font-medium line-clamp-1">
                        ⚠️ {p.anomalies[0].title}: {p.anomalies[0].description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Side Risk Metrics & Action */}
                <div className="flex items-center gap-6 shrink-0 border-t md:border-t-0 border-slate-800 pt-3 md:pt-0">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Sanctioned Budget
                    </span>
                    <span className="text-sm font-bold text-slate-200">
                      {formatINR(p.sanctionedAmountLakhs)}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Progress Gap
                    </span>
                    <span className="text-xs font-bold text-amber-400">
                      Phy {p.physicalProgress}% / Fin {p.financialProgress}%
                    </span>
                  </div>

                  {/* Risk Badge */}
                  <div className="text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black block ${getRiskBadgeClass(
                        p.riskScore.level
                      )}`}
                    >
                      {p.riskScore.overallScore} / 100
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase font-bold block mt-1">
                      {p.riskScore.level} RISK
                    </span>
                  </div>

                  <button className="p-2 rounded-xl bg-emerald-600/20 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white border border-emerald-500/30 transition">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
