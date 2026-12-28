import React from "react";
import {
  ShieldAlert,
  AlertTriangle,
  Building,
  TrendingUp,
  Search,
  Eye,
  CheckCircle,
  FileCheck,
  Zap,
} from "lucide-react";
import { Project } from "../types";
import { formatINR, getRiskBadgeClass, getStatusBadgeClass } from "../utils/formatters";

interface DashboardProps {
  projects: Project[];
  onSelectProject: (proj: Project) => void;
  onNavigateTab: (tab: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  onSelectProject,
  onNavigateTab,
}) => {
  const totalProjects = projects.length;
  const totalAllocated = projects.reduce(
    (acc, p) => acc + p.sanctionedAmountLakhs,
    0
  );
  const totalExpenditure = projects.reduce(
    (acc, p) => acc + p.actualExpenditureLakhs,
    0
  );
  const flaggedProjects = projects.filter(
    (p) => p.riskScore.overallScore >= 61
  );
  const criticalProjects = projects.filter(
    (p) => p.riskScore.overallScore >= 81
  );
  const highProjects = projects.filter(
    (p) => p.riskScore.overallScore >= 61 && p.riskScore.overallScore < 81
  );
  const mediumProjects = projects.filter(
    (p) => p.riskScore.overallScore >= 31 && p.riskScore.overallScore < 61
  );
  const lowProjects = projects.filter((p) => p.riskScore.overallScore < 31);

  const underInvestigationCount = projects.filter(
    (p) => p.investigationStatus === "UNDER_REVIEW" || p.investigationStatus === "ESCALATED"
  ).length;

  const potentialExposure = flaggedProjects.reduce(
    (acc, p) => acc + p.actualExpenditureLakhs,
    0
  );

  const top10Review = [...projects]
    .sort((a, b) => b.riskScore.overallScore - a.riskScore.overallScore)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div>
          <h2 className="text-xl font-black text-white tracking-wide flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-emerald-400" />
            MPLAD Scheme AI Governance Command Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time multi-factor anomaly detection, risk scoring & automated audit prioritization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab("investigation-queue")}
            className="flex items-center gap-2 px-4 py-2 bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-950/50 transition active:scale-95"
          >
            <AlertTriangle className="w-4 h-4" />
            View {criticalProjects.length} Critical Risks
          </button>
          <button
            onClick={() => onNavigateTab("copilot")}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600/90 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-950/50 transition active:scale-95"
          >
            <Zap className="w-4 h-4" />
            Launch AI Copilot
          </button>
        </div>
      </div>

      {/* 7 Key Governance KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {/* Total Projects */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
            <span>Total Projects</span>
            <Building className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xl font-black text-white mt-2">{totalProjects}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">MPLAD Allotments</p>
        </div>

        {/* Total Sanctioned */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
            <span>Sanctioned Budget</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl font-black text-emerald-400 mt-2">
            {formatINR(totalAllocated)}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Total Outlay</p>
        </div>

        {/* Total Expenditure */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
            <span>Actual Released</span>
            <FileCheck className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-xl font-black text-teal-300 mt-2">
            {formatINR(totalExpenditure)}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Fund Utilization</p>
        </div>

        {/* Flagged Projects */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
            <span>Flagged Projects</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-black text-amber-400 mt-2">
            {flaggedProjects.length}
          </p>
          <p className="text-[10px] text-amber-400/80 mt-0.5">
            {((flaggedProjects.length / totalProjects) * 100).toFixed(0)}% of Total
          </p>
        </div>

        {/* Critical Risk */}
        <div className="bg-slate-900/80 border border-red-500/30 bg-red-950/10 p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between text-red-300 text-[11px] font-semibold">
            <span>Critical Risks</span>
            <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
          </div>
          <p className="text-xl font-black text-red-400 mt-2">
            {criticalProjects.length}
          </p>
          <p className="text-[10px] text-red-400/80 mt-0.5">Score 81–100</p>
        </div>

        {/* Potential Financial Exposure */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
            <span>Risk Exposure</span>
            <Search className="w-4 h-4 text-orange-400" />
          </div>
          <p className="text-xl font-black text-orange-400 mt-2">
            {formatINR(potentialExposure)}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Flagged Releases</p>
        </div>

        {/* Under Investigation */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold">
            <span>Under Review</span>
            <CheckCircle className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xl font-black text-blue-400 mt-2">
            {underInvestigationCount}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">Active Audits</p>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Level Distribution */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
            <span>AI Risk Score Distribution</span>
            <span className="text-xs text-slate-400 font-normal">All 150+ Works</span>
          </h3>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-red-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500" /> Critical (81–100)
                </span>
                <span className="text-slate-300">
                  {criticalProjects.length} ({((criticalProjects.length / totalProjects) * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 rounded-full"
                  style={{ width: `${(criticalProjects.length / totalProjects) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-orange-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-orange-500" /> High (61–80)
                </span>
                <span className="text-slate-300">
                  {highProjects.length} ({((highProjects.length / totalProjects) * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 rounded-full"
                  style={{ width: `${(highProjects.length / totalProjects) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-amber-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" /> Medium (31–60)
                </span>
                <span className="text-slate-300">
                  {mediumProjects.length} ({((mediumProjects.length / totalProjects) * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${(mediumProjects.length / totalProjects) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> Low (0–30)
                </span>
                <span className="text-slate-300">
                  {lowProjects.length} ({((lowProjects.length / totalProjects) * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${(lowProjects.length / totalProjects) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Anomaly Category Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Detected Anomaly Category Distribution
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-red-400 block">
                Progress Mismatch
              </span>
              <p className="text-lg font-black text-white mt-1">42 Works</p>
              <p className="text-[10px] text-slate-400">Financial progress ahead of ground completion</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-amber-400 block">
                Cost Variance
              </span>
              <p className="text-lg font-black text-white mt-1">29 Works</p>
              <p className="text-[10px] text-slate-400">Cost 30%+ above peer group benchmark</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-orange-400 block">
                Contractor Cluster
              </span>
              <p className="text-lg font-black text-white mt-1">18 Vendors</p>
              <p className="text-[10px] text-slate-400">Single vendor high project allocation</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-purple-400 block">
                Timeline Stagnation
              </span>
              <p className="text-lg font-black text-white mt-1">36 Works</p>
              <p className="text-[10px] text-slate-400">3+ extensions with low physical progress</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-blue-400 block">
                Payment Concentration
              </span>
              <p className="text-lg font-black text-white mt-1">21 Works</p>
              <p className="text-[10px] text-slate-400">Large tranche payouts prior to milestone</p>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <span className="text-[11px] font-bold text-pink-400 block">
                Duplicate Matching
              </span>
              <p className="text-lg font-black text-white mt-1">7 Matches</p>
              <p className="text-[10px] text-slate-400">Potential duplicate entry across districts</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top 10 Projects Requiring Review Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              Top 10 High-Risk Projects Requiring Immediate Review
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ranked dynamically by AI Risk Score, financial exposure & anomaly signals.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab("investigation-queue")}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition"
          >
            View Full Priority Queue →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="pb-3 pr-4">Project Code & Name</th>
                <th className="pb-3 pr-4">District</th>
                <th className="pb-3 pr-4">Budget</th>
                <th className="pb-3 pr-4">Progress Mismatch</th>
                <th className="pb-3 pr-4">AI Risk Score</th>
                <th className="pb-3 pr-4">Primary Anomaly Signal</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {top10Review.map((p) => {
                const topAnomaly = p.anomalies[0];
                return (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 pr-4 font-medium text-white max-w-xs truncate">
                      <span className="font-mono text-[11px] text-emerald-400 block">
                        {p.projectCode}
                      </span>
                      <span className="truncate block font-semibold">{p.name}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{p.district}</td>
                    <td className="py-3 pr-4 font-semibold text-slate-200">
                      {formatINR(p.sanctionedAmountLakhs)}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="text-[11px]">
                        <span className="text-emerald-400 font-bold">Phy: {p.physicalProgress}%</span>
                        <span className="text-slate-500 mx-1">|</span>
                        <span className="text-amber-400 font-bold">Fin: {p.financialProgress}%</span>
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
                    <td className="py-3 pr-4 text-slate-300 max-w-xs truncate">
                      {topAnomaly ? (
                        <span className="text-[11px] text-amber-300 font-medium truncate block">
                          {topAnomaly.title}
                        </span>
                      ) : (
                        <span className="text-slate-500">Standard Pattern</span>
                      )}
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
                        <Eye className="w-3.5 h-3.5" /> Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
