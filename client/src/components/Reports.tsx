import React from "react";
import { FileText, Download, ShieldAlert, CheckCircle2 } from "lucide-react";
import { Project } from "../types";
import { formatINR, getRiskBadgeClass } from "../utils/formatters";
import { generateProjectPDFReport } from "../services/pdfReport";

interface ReportsProps {
  projects: Project[];
}

export const Reports: React.FC<ReportsProps> = ({ projects }) => {
  const flaggedProjects = projects.filter((p) => p.riskScore.overallScore >= 61);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            AI Anomaly Investigation Report Exporter
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Generate formal audit briefs containing evidence, factor contributions, peer comparisons, and recommended checks.
          </p>
        </div>

        <span className="text-xs font-semibold text-slate-300 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          Flagged Reports Available: {flaggedProjects.length}
        </span>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {flaggedProjects.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No high-risk flagged projects currently require exported investigation briefs.
          </div>
        ) : (
          flaggedProjects.map((p) => (
            <div
              key={p.id}
              className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4 hover:border-slate-700 transition"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    {p.projectCode}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-xs text-slate-300 font-medium">
                    {p.district}, {p.state}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white">{p.name}</h4>
                <p className="text-[11px] text-slate-400">
                  Sanctioned Budget: {formatINR(p.sanctionedAmountLakhs)} • Contractor: {p.contractorName}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black ${getRiskBadgeClass(
                    p.riskScore.level
                  )}`}
                >
                  Score {p.riskScore.overallScore}/100
                </span>

                <button
                  onClick={() => generateProjectPDFReport(p)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition active:scale-95 shadow-md shadow-emerald-950/50"
                >
                  <Download className="w-3.5 h-3.5" /> Download Report
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
