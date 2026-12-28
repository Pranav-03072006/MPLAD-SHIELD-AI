import React from "react";
import { Calendar, DollarSign, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Project } from "../types";
import { formatDate, formatINR } from "../utils/formatters";

interface AnomalyTimelineProps {
  project: Project;
}

export const AnomalyTimeline: React.FC<AnomalyTimelineProps> = ({ project }) => {
  const events = [
    {
      date: project.startDate,
      title: "Project Sanctioned & Tender Awarded",
      type: "MILESTONE",
      description: `Sanctioned Budget ₹${project.sanctionedAmountLakhs} Lakh awarded to ${project.contractorName}`,
      isSuspicious: false,
    },
    {
      date: "2024-02-15",
      title: "Initial Tranche Released (35% Funds)",
      type: "PAYMENT",
      description: "First installment disbursed to contractor.",
      isSuspicious: false,
    },
    {
      date: "2024-04-30",
      title: "Stage 2 Payment Released (75% Total Funds)",
      type: "PAYMENT",
      description: "Disbursement completed despite physical completion stalled at 35%.",
      isSuspicious: project.financialProgress - project.physicalProgress >= 25,
      suspiciousReason: "Payment released substantially ahead of verified ground physical progress.",
    },
    {
      date: project.expectedCompletion,
      title: "Target Completion Date Reached",
      type: "SCHEDULE",
      description: `Target date passed. Work status: ${project.status}`,
      isSuspicious: project.status === "DELAYED",
      suspiciousReason: "Completion timeline exceeded with outstanding ground completion.",
    },
  ];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-400" />
            Project Milestone & Anomaly Timeline
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Sequential audit history highlighting payment releases, progress updates & red-flagged events.
          </p>
        </div>

        <span className="text-xs font-mono font-bold bg-slate-950 text-slate-300 border border-slate-800 px-3 py-1 rounded-xl">
          Revisions: {project.revisionCount || 0}
        </span>
      </div>

      {/* Vertical Timeline */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {events.map((evt, idx) => (
          <div key={idx} className="relative group">
            {/* Dot Node */}
            <div
              className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                evt.isSuspicious
                  ? "bg-red-500/20 border-red-500 text-red-400 animate-pulse"
                  : "bg-slate-950 border-emerald-500 text-emerald-400"
              }`}
            >
              {evt.isSuspicious ? "!" : "✓"}
            </div>

            {/* Event Card */}
            <div
              className={`p-4 rounded-xl border text-xs space-y-1 transition ${
                evt.isSuspicious
                  ? "bg-red-950/20 border-red-500/40 shadow-lg shadow-red-950/20"
                  : "bg-slate-950 border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-slate-400 text-[10px]">
                  {formatDate(evt.date)}
                </span>
                {evt.isSuspicious && (
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 uppercase">
                    Suspicious Event Flag
                  </span>
                )}
              </div>

              <h4 className="font-bold text-white text-xs">{evt.title}</h4>
              <p className="text-slate-300">{evt.description}</p>

              {evt.isSuspicious && (
                <div className="mt-2 p-2 rounded bg-red-950/40 border border-red-500/30 text-[11px] text-red-300 font-medium">
                  ⚠️ AI Alert: {evt.suspiciousReason}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
