import React, { useState } from "react";
import { Users, Building, MapPin, AlertTriangle, ShieldAlert, ChevronRight } from "lucide-react";
import { Contractor, Project } from "../types";
import { formatINR } from "../utils/formatters";

interface ContractorGraphProps {
  contractors: Contractor[];
  projects: Project[];
  onSelectProject: (p: Project) => void;
}

export const ContractorGraph: React.FC<ContractorGraphProps> = ({
  contractors,
  projects,
  onSelectProject,
}) => {
  const [selectedContractorId, setSelectedContractorId] = useState<string>(
    contractors[0]?.id || ""
  );

  const selectedContractor = contractors.find((c) => c.id === selectedContractorId);
  const contractorProjects = projects.filter(
    (p) =>
      p.contractorId === selectedContractorId ||
      (selectedContractor &&
        p.contractorName.toLowerCase() === selectedContractor.name.toLowerCase())
  );

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            Contractor Award Concentration & Relationship Graph
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Identify single-vendor allocation clusters, award density & cross-district vendor risk.
          </p>
        </div>

        <div className="text-xs font-semibold text-slate-300 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          Total Registered Vendors: {contractors.length}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side Vendor Selector Cards */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto pr-1 custom-scrollbar">
          {contractors.map((c) => {
            const isSelected = c.id === selectedContractorId;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedContractorId(c.id)}
                className={`p-4 rounded-xl border cursor-pointer transition ${
                  isSelected
                    ? "bg-slate-800 border-amber-500/50 shadow-md shadow-amber-950/20"
                    : "bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">{c.name}</h4>
                    <span className="font-mono text-[10px] text-slate-400">
                      {c.registrationId} • {c.district}
                    </span>
                  </div>

                  {c.highRiskCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                      {c.highRiskCount} High Risk
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-300 font-semibold pt-2 border-t border-slate-900">
                  <span>{c.totalProjects} Active Projects</span>
                  <span className="text-amber-400">{formatINR(c.totalValueLakhs)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side Graph & Relationship Details */}
        <div className="lg:col-span-7 space-y-4">
          {selectedContractor ? (
            <div className="space-y-4">
              {/* Selected Contractor Details Panel */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 uppercase font-bold">
                      SELECTED VENDOR PROFILE
                    </span>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      {selectedContractor.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Contact: {selectedContractor.contactPerson} ({selectedContractor.phone})
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-black text-amber-400">
                      {formatINR(selectedContractor.totalValueLakhs)}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-semibold">
                      Total Award Volume
                    </span>
                  </div>
                </div>

                {/* Vendor Key Stats Grid */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] uppercase block font-bold">
                      Total Works
                    </span>
                    <span className="text-sm font-bold text-white">
                      {selectedContractor.totalProjects}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] uppercase block font-bold">
                      Completed
                    </span>
                    <span className="text-sm font-bold text-emerald-400">
                      {selectedContractor.completedProjects}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] uppercase block font-bold">
                      Delayed
                    </span>
                    <span className="text-sm font-bold text-orange-400">
                      {selectedContractor.delayedProjects}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 text-[10px] uppercase block font-bold">
                      High Risk
                    </span>
                    <span className="text-sm font-bold text-red-400">
                      {selectedContractor.highRiskCount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Node Relationship Connection Visualizer */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Connected Project Nodes ({contractorProjects.length})</span>
                  <span className="text-[10px] text-amber-400 font-mono">
                    Node Link Map: Contractor → Project → District
                  </span>
                </h4>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                  {contractorProjects.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500 text-center">
                      No direct project nodes linked to this vendor in database.
                    </div>
                  ) : (
                    contractorProjects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => onSelectProject(p)}
                        className="bg-slate-900 hover:bg-slate-800/80 p-3 rounded-xl border border-slate-800 cursor-pointer transition flex items-center justify-between"
                      >
                        <div className="space-y-0.5">
                          <span className="font-mono text-[10px] text-emerald-400 font-bold block">
                            {p.projectCode} • {p.district}
                          </span>
                          <span className="text-xs font-bold text-white block">
                            {p.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-200">
                            {formatINR(p.sanctionedAmountLakhs)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              p.riskScore.overallScore >= 61
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : "bg-emerald-500/20 text-emerald-400"
                            }`}
                          >
                            Score {p.riskScore.overallScore}
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-500" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500 text-xs">
              Select a vendor from the list to inspect node relationships.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
