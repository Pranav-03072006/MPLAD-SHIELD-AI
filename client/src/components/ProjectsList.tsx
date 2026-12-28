import React, { useState } from "react";
import { Building, Filter, Eye, Search } from "lucide-react";
import { Project, RiskLevel } from "../types";
import { formatINR, getRiskBadgeClass, getStatusBadgeClass } from "../utils/formatters";

interface ProjectsListProps {
  projects: Project[];
  onSelectProject: (p: Project) => void;
}

export const ProjectsList: React.FC<ProjectsListProps> = ({
  projects,
  onSelectProject,
}) => {
  const [filterWorkType, setFilterWorkType] = useState<string>("ALL");
  const [filterRisk, setFilterRisk] = useState<string>("ALL");
  const [filterDistrict, setFilterDistrict] = useState<string>("ALL");

  const districts = Array.from(new Set(projects.map((p) => p.district))).sort();
  const workTypes = Array.from(new Set(projects.map((p) => p.workType))).sort();

  const filtered = projects.filter((p) => {
    if (filterWorkType !== "ALL" && p.workType !== filterWorkType) return false;
    if (filterRisk !== "ALL" && p.riskScore.level !== filterRisk) return false;
    if (filterDistrict !== "ALL" && p.district !== filterDistrict) return false;
    return true;
  });

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-emerald-400" />
            MPLAD All Projects Audit Registry
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Showing {filtered.length} of {projects.length} monitored project records.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-slate-300">
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical (81–100)</option>
              <option value="HIGH">High (61–80)</option>
              <option value="MEDIUM">Medium (31–60)</option>
              <option value="LOW">Low (0–30)</option>
            </select>
          </div>

          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-slate-300">
            <select
              value={filterWorkType}
              onChange={(e) => setFilterWorkType(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {workTypes.map((wt) => (
                <option key={wt} value={wt}>
                  {wt}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-slate-300">
            <select
              value={filterDistrict}
              onChange={(e) => setFilterDistrict(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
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

      {/* Projects Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
              <th className="pb-3 pr-4">Code & Project Name</th>
              <th className="pb-3 pr-4">District</th>
              <th className="pb-3 pr-4">Work Category</th>
              <th className="pb-3 pr-4">Sanctioned Budget</th>
              <th className="pb-3 pr-4">Physical vs Financial</th>
              <th className="pb-3 pr-4">AI Risk Score</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-800/40 transition">
                <td className="py-3 pr-4 font-medium text-white max-w-xs truncate">
                  <span className="font-mono text-[11px] text-emerald-400 block">
                    {p.projectCode}
                  </span>
                  <span className="truncate block font-semibold">{p.name}</span>
                </td>
                <td className="py-3 pr-4 text-slate-300">{p.district}</td>
                <td className="py-3 pr-4 text-slate-400">{p.workType}</td>
                <td className="py-3 pr-4 font-semibold text-slate-200">
                  {formatINR(p.sanctionedAmountLakhs)}
                </td>
                <td className="py-3 pr-4">
                  <div className="text-[11px]">
                    <span className="text-emerald-400 font-bold">Phy {p.physicalProgress}%</span>
                    <span className="text-slate-500 mx-1">/</span>
                    <span className="text-amber-400 font-bold">Fin {p.financialProgress}%</span>
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black ${getRiskBadgeClass(
                      p.riskScore.level
                    )}`}
                  >
                    {p.riskScore.overallScore}/100
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeClass(
                      p.investigationStatus
                    )}`}
                  >
                    {p.investigationStatus.replace("_", " ")}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <button
                    onClick={() => onSelectProject(p)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-bold transition active:scale-95"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
