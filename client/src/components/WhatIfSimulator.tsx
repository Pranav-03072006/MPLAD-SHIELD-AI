import React, { useState } from "react";
import { Sliders, RefreshCw, ArrowRight, TrendingDown, TrendingUp, HelpCircle, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";
import { Project, WhatIfResult } from "../types";
import { simulateWhatIf } from "../utils/anomalyEngine";
import { formatINR, getRiskBadgeClass } from "../utils/formatters";

interface WhatIfSimulatorProps {
  project: Project;
  allProjects: Project[];
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  project: initialProject,
  allProjects,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProject?.id || (allProjects.length > 0 ? allProjects[0].id : "")
  );

  const activeProject =
    allProjects.find((p) => p.id === selectedProjectId) || initialProject || allProjects[0];

  const [physicalProgress, setPhysicalProgress] = useState<number>(
    activeProject?.physicalProgress ?? 50
  );
  const [financialProgress, setFinancialProgress] = useState<number>(
    activeProject?.financialProgress ?? 50
  );
  const [sanctionedCost, setSanctionedCost] = useState<number>(
    activeProject?.sanctionedAmountLakhs ?? 20
  );
  const [extensionMonths, setExtensionMonths] = useState<number>(0);

  // When selected project changes, update local slider defaults
  const handleProjectSelect = (id: string) => {
    setSelectedProjectId(id);
    const proj = allProjects.find((p) => p.id === id);
    if (proj) {
      setPhysicalProgress(proj.physicalProgress);
      setFinancialProgress(proj.financialProgress);
      setSanctionedCost(proj.sanctionedAmountLakhs);
      setExtensionMonths(0);
    }
  };

  // Preset Scenario Handlers
  const applyPresetScenario = (scenario: "completed" | "leakage" | "overrun") => {
    if (!activeProject) return;
    if (scenario === "completed") {
      setPhysicalProgress(90);
      setFinancialProgress(90);
      setSanctionedCost(activeProject.sanctionedAmountLakhs);
      setExtensionMonths(0);
    } else if (scenario === "leakage") {
      setPhysicalProgress(25);
      setFinancialProgress(95);
      setSanctionedCost(activeProject.sanctionedAmountLakhs);
      setExtensionMonths(0);
    } else if (scenario === "overrun") {
      setPhysicalProgress(activeProject.physicalProgress);
      setFinancialProgress(activeProject.financialProgress);
      setSanctionedCost(parseFloat((activeProject.sanctionedAmountLakhs * 1.5).toFixed(1)));
      setExtensionMonths(6);
    }
  };

  const resetSimulation = () => {
    if (activeProject) {
      setPhysicalProgress(activeProject.physicalProgress);
      setFinancialProgress(activeProject.financialProgress);
      setSanctionedCost(activeProject.sanctionedAmountLakhs);
      setExtensionMonths(0);
    }
  };

  if (!activeProject) {
    return (
      <div className="p-8 text-center text-slate-400">
        No project data available for What-If simulation.
      </div>
    );
  }

  // Run real-time simulation engine
  const result: WhatIfResult = simulateWhatIf(
    activeProject,
    {
      projectId: activeProject.id,
      overridePhysicalProgress: physicalProgress,
      overrideFinancialProgress: financialProgress,
      overrideSanctionedCost: sanctionedCost,
      overrideTimelineExtensionMonths: extensionMonths,
    },
    allProjects,
    []
  );

  const minCost = Math.max(1, Math.floor(activeProject.sanctionedAmountLakhs * 0.4));
  const maxCost = Math.ceil(activeProject.sanctionedAmountLakhs * 2.5);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block mb-1">
            INTERACTIVE RISK TESTING LAB
          </span>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            What-If Simulator (Risk Calculator)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Test hypothetical progress updates & budget changes to see real-time AI risk score impact.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-400">Select Project:</label>
            <select
              value={selectedProjectId}
              onChange={(e) => handleProjectSelect(e.target.value)}
              className="bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-medium focus:outline-none focus:border-emerald-500 max-w-xs cursor-pointer"
            >
              {allProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectCode} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={resetSimulation}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* How It Works Explanation Box (Simple Guide) */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-xl text-xs space-y-2 text-slate-200">
        <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm">
          <HelpCircle className="w-4 h-4" />
          <span>Yeh Simulator Kaise Kaam Karta Hai? (Easy Guide)</span>
        </div>
        <p className="text-slate-300 leading-relaxed">
          Yeh ek <strong>Testing Calculator</strong> hai. Isme aap sliders ko change karke dekh sakte hain ki agar ground par kaam complete hota hai, ya paise release hote hain, to AI Risk Score kitna kam ya zyada hoga.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-medium text-[11px]">
          <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center shrink-0">1</span>
            <span>Choose a project or scenario</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center shrink-0">2</span>
            <span>Move the sliders below</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center shrink-0">3</span>
            <span>See live AI score change!</span>
          </div>
        </div>
      </div>

      {/* Quick 1-Click Preset Scenario Buttons */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-400" />
          Quick Test Scenarios (1-Click Presets):
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => applyPresetScenario("completed")}
            className="p-3 bg-slate-950 hover:bg-slate-800 border border-emerald-500/40 rounded-xl text-left transition space-y-1 group"
          >
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Scenario 1: Work Completed Ground
            </span>
            <p className="text-[11px] text-slate-400">
              Sets Physical Progress = 90% and Financial = 90%. Watch risk drop to LOW!
            </p>
          </button>

          <button
            onClick={() => applyPresetScenario("leakage")}
            className="p-3 bg-slate-950 hover:bg-slate-800 border border-red-500/40 rounded-xl text-left transition space-y-1 group"
          >
            <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Scenario 2: High Disbursement Gap
            </span>
            <p className="text-[11px] text-slate-400">
              Sets Financial = 95% but Physical = 25%. Watch risk shoot up to CRITICAL!
            </p>
          </button>

          <button
            onClick={() => applyPresetScenario("overrun")}
            className="p-3 bg-slate-950 hover:bg-slate-800 border border-amber-500/40 rounded-xl text-left transition space-y-1 group"
          >
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <Sliders className="w-4 h-4" /> Scenario 3: +50% Budget & +6 Mos Delay
            </span>
            <p className="text-[11px] text-slate-400">
              Simulates budget overrun (+50%) & timeline extensions.
            </p>
          </button>
        </div>
      </div>

      {/* Selected Target Project Info Badge */}
      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
            {activeProject.projectCode}
          </span>
          <span className="text-white font-bold">{activeProject.name}</span>
          <span className="text-slate-400">({activeProject.district})</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Original Progress: <strong className="text-emerald-400">{activeProject.physicalProgress}% Phys</strong> / <strong className="text-amber-400">{activeProject.financialProgress}% Fin</strong></span>
          <span>Sanctioned: <strong className="text-white">{formatINR(activeProject.sanctionedAmountLakhs)}</strong></span>
        </div>
      </div>

      {/* 4 Interactive Parameter Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 bg-slate-950 p-5 rounded-2xl border border-slate-800">
        {/* Physical Progress Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <label className="text-slate-300">Physical Progress (Ground)</label>
            <span className="text-emerald-400 font-mono text-sm">{physicalProgress}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={physicalProgress}
            onChange={(e) => setPhysicalProgress(Number(e.target.value))}
            className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>Original: {activeProject.physicalProgress}%</span>
            <span className="text-emerald-400 font-bold">Testing: {physicalProgress}%</span>
          </div>
        </div>

        {/* Financial Progress Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <label className="text-slate-300">Financial Released (Funds)</label>
            <span className="text-amber-400 font-mono text-sm">{financialProgress}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={financialProgress}
            onChange={(e) => setFinancialProgress(Number(e.target.value))}
            className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>Original: {activeProject.financialProgress}%</span>
            <span className="text-amber-400 font-bold">Testing: {financialProgress}%</span>
          </div>
        </div>

        {/* Sanctioned Cost Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <label className="text-slate-300">Sanctioned Budget Cost</label>
            <span className="text-teal-400 font-mono text-sm">₹{sanctionedCost.toFixed(1)} L</span>
          </div>
          <input
            type="range"
            min={minCost}
            max={maxCost}
            step="0.5"
            value={sanctionedCost}
            onChange={(e) => setSanctionedCost(Number(e.target.value))}
            className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>Original: ₹{activeProject.sanctionedAmountLakhs} L</span>
            <span className="text-teal-400 font-bold">Testing: ₹{sanctionedCost.toFixed(1)} L</span>
          </div>
        </div>

        {/* Timeline Extension Months Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <label className="text-slate-300">Timeline Extensions</label>
            <span className="text-purple-400 font-mono text-sm">+{extensionMonths} Mos</span>
          </div>
          <input
            type="range"
            min="0"
            max="12"
            value={extensionMonths}
            onChange={(e) => setExtensionMonths(Number(e.target.value))}
            className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>Revisions: {activeProject.revisionCount || 0}</span>
            <span className="text-purple-400 font-bold">Total: {(activeProject.revisionCount || 0) + extensionMonths} Mos</span>
          </div>
        </div>
      </div>

      {/* LIVE BEFORE vs AFTER SIMULATION OUTCOME */}
      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          {/* BEFORE */}
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              ORIGINAL RISK SCORE
            </span>
            <span
              className={`text-2xl font-black inline-block px-3 py-1 rounded-xl ${getRiskBadgeClass(
                result.beforeLevel
              )}`}
            >
              {result.beforeScore} / 100
            </span>
            <span className="text-xs font-bold text-slate-400 block uppercase mt-1">
              {result.beforeLevel} RISK
            </span>
          </div>

          {/* ARROW & DELTA */}
          <div className="text-center space-y-1">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-900 border border-slate-800 text-emerald-400">
              <ArrowRight className="w-5 h-5" />
            </div>
            <span
              className={`text-xs font-bold block ${
                result.scoreChangeDelta < 0
                  ? "text-emerald-400"
                  : result.scoreChangeDelta > 0
                  ? "text-red-400"
                  : "text-slate-400"
              }`}
            >
              {result.scoreChangeDelta > 0 ? `+${result.scoreChangeDelta}` : result.scoreChangeDelta} Risk Score Shift
            </span>
          </div>

          {/* AFTER */}
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              SIMULATED RISK SCORE
            </span>
            <span
              className={`text-2xl font-black inline-block px-3 py-1 rounded-xl ${getRiskBadgeClass(
                result.afterLevel
              )}`}
            >
              {result.afterScore} / 100
            </span>
            <span className="text-xs font-bold text-slate-400 block uppercase mt-1">
              {result.afterLevel} RISK
            </span>
          </div>
        </div>

        {/* AI Explanation Banner */}
        <div
          className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
            result.scoreChangeDelta < 0
              ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
              : result.scoreChangeDelta > 0
              ? "bg-red-950/30 border-red-500/40 text-red-200"
              : "bg-slate-900 border-slate-800 text-slate-300"
          }`}
        >
          {result.scoreChangeDelta <= 0 ? (
            <TrendingDown className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <TrendingUp className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-bold text-white text-xs block">AI Simulation Reasoning Outcome:</span>
            <p className="mt-0.5">{result.explanation}</p>
          </div>
        </div>

        {/* Factor Deltas Table */}
        <div className="space-y-3 pt-2 border-t border-slate-800/80">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Risk Factor Impact Breakdown
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {result.factorDeltas.map((factorItem, idx) => {
              const factorDiff = factorItem.after - factorItem.before;
              return (
                <div key={idx} className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-300 block truncate">
                    {factorItem.factor}
                  </span>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400 font-mono">{factorItem.before} pts</span>
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className={`font-mono font-bold ${factorDiff > 0 ? 'text-red-400' : factorDiff < 0 ? 'text-emerald-400' : 'text-slate-300'}`}>
                      {factorItem.after} pts
                    </span>
                  </div>
                  <div className="text-[10px] text-right font-medium">
                    {factorDiff < 0 && <span className="text-emerald-400">▼ {Math.abs(factorDiff)} pts reduced</span>}
                    {factorDiff > 0 && <span className="text-red-400">▲ +{factorDiff} pts added</span>}
                    {factorDiff === 0 && <span className="text-slate-500">Unchanged</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
