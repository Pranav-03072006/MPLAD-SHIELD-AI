import React from "react";
import { ShieldAlert, AlertTriangle, Info, CheckCircle2 } from "lucide-react";
import { Project } from "../types";
import { getRiskBadgeClass } from "../utils/formatters";

interface AnomalyExplainProps {
  project: Project;
}

export const AnomalyExplain: React.FC<AnomalyExplainProps> = ({ project }) => {
  const { riskScore, anomalies } = project;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header Safeguard Banner */}
      <div className="flex items-start justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block mb-1">
            EXPLAINABLE AI ENGINE V2.4
          </span>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            Why Was This Project Flagged?
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Transparent breakdown of multi-factor AI risk signals, peer comparisons, and evidentiary findings.
          </p>
        </div>

        <div className="text-right">
          <span
            className={`px-4 py-1.5 rounded-xl text-sm font-black inline-block shadow-lg ${getRiskBadgeClass(
              riskScore.level
            )}`}
          >
            {riskScore.overallScore} / 100 Risk Score
          </span>
          <p className="text-[10px] text-slate-400 uppercase font-bold mt-1.5">
            {riskScore.level} ANOMALY CLASSIFICATION
          </p>
        </div>
      </div>

      {/* Ethical Safeguard Notice */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-300">
        <Info className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
        <div>
          <span className="font-bold text-amber-200">Governance Notice:</span>
          <p className="mt-0.5 text-amber-300/90 leading-relaxed">
            The AI engine flags <span className="font-semibold text-white">"Potential anomalies requiring human verification"</span>.
            It does not declare fraud or wrongdoing. Authorized inspectors must conduct physical site verification.
          </p>
        </div>
      </div>

      {/* Visual Risk Score Breakdown Bar */}
      <div className="space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span>Multi-Factor Contribution Breakdown</span>
          <span className="font-mono text-emerald-400">{riskScore.overallScore} Total Points</span>
        </div>

        {/* Multi-segment stacked progress bar */}
        <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden flex gap-0.5">
          <div
            style={{ width: `${(riskScore.factors.costScore / 100) * 100}%` }}
            className="bg-red-500 h-full"
            title={`Cost Anomaly: +${riskScore.factors.costScore}`}
          />
          <div
            style={{ width: `${(riskScore.factors.progressMismatchScore / 100) * 100}%` }}
            className="bg-orange-500 h-full"
            title={`Progress Mismatch: +${riskScore.factors.progressMismatchScore}`}
          />
          <div
            style={{ width: `${(riskScore.factors.contractorScore / 100) * 100}%` }}
            className="bg-amber-500 h-full"
            title={`Contractor Pattern: +${riskScore.factors.contractorScore}`}
          />
          <div
            style={{ width: `${(riskScore.factors.timelineScore / 100) * 100}%` }}
            className="bg-purple-500 h-full"
            title={`Timeline Delay: +${riskScore.factors.timelineScore}`}
          />
          <div
            style={{ width: `${(riskScore.factors.paymentScore / 100) * 100}%` }}
            className="bg-blue-500 h-full"
            title={`Payment Discrepancy: +${riskScore.factors.paymentScore}`}
          />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-400 pt-2 border-t border-slate-900">
          {riskScore.factors.costScore > 0 && (
            <span className="flex items-center gap-1 text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Cost Anomaly (+{riskScore.factors.costScore})
            </span>
          )}
          {riskScore.factors.progressMismatchScore > 0 && (
            <span className="flex items-center gap-1 text-orange-400">
              <span className="w-2 h-2 rounded-full bg-orange-500" /> Progress Mismatch (+{riskScore.factors.progressMismatchScore})
            </span>
          )}
          {riskScore.factors.contractorScore > 0 && (
            <span className="flex items-center gap-1 text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Contractor Pattern (+{riskScore.factors.contractorScore})
            </span>
          )}
          {riskScore.factors.timelineScore > 0 && (
            <span className="flex items-center gap-1 text-purple-400">
              <span className="w-2 h-2 rounded-full bg-purple-500" /> Timeline Delay (+{riskScore.factors.timelineScore})
            </span>
          )}
          {riskScore.factors.paymentScore > 0 && (
            <span className="flex items-center gap-1 text-blue-400">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> Payment Discrepancy (+{riskScore.factors.paymentScore})
            </span>
          )}
        </div>
      </div>

      {/* Evidentiary Signals List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Detected Evidentiary Signals ({anomalies.length})
        </h4>

        {anomalies.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            No elevated anomaly signals detected. Project metrics align with normal peer benchmarks.
          </div>
        ) : (
          anomalies.map((anom) => (
            <div
              key={anom.id}
              className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className={`w-4 h-4 ${
                      anom.severity === "CRITICAL"
                        ? "text-red-400"
                        : anom.severity === "HIGH"
                        ? "text-orange-400"
                        : "text-amber-400"
                    }`}
                  />
                  <h5 className="text-xs font-bold text-white">{anom.title}</h5>
                </div>
                <span className="text-[10px] font-mono font-bold bg-slate-900 text-emerald-400 border border-slate-800 px-2 py-0.5 rounded-full">
                  +{anom.contribution} pts
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{anom.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-900">
                <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 font-bold uppercase text-[9px] block">
                    Empirical Evidence
                  </span>
                  <span className="text-slate-200 font-medium">{anom.evidence}</span>
                </div>
                <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 font-bold uppercase text-[9px] block">
                    Peer Benchmark Comparison
                  </span>
                  <span className="text-slate-200 font-medium">{anom.comparison}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
