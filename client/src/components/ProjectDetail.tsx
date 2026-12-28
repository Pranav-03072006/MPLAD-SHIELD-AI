import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Building,
  Calendar,
  DollarSign,
  Users,
  CheckSquare,
  FileText,
  Sliders,
  GitCompare,
  ArrowLeft,
  Download,
  AlertTriangle,
  Clock,
  Search,
  CheckCircle2,
  Check,
} from "lucide-react";
import { InvestigationStatus, Project } from "../types";
import { formatINR, formatDate, getRiskBadgeClass, getStatusBadgeClass } from "../utils/formatters";
import { AnomalyExplain } from "./AnomalyExplain";
import { ProjectCompare } from "./ProjectCompare";
import { WhatIfSimulator } from "./WhatIfSimulator";
import { AnomalyTimeline } from "./AnomalyTimeline";
import { generateProjectPDFReport } from "../services/pdfReport";
import { apiService } from "../services/api";

interface ProjectDetailProps {
  project: Project;
  allProjects: Project[];
  onBack: () => void;
  onUpdateStatus: (id: string, status: InvestigationStatus, notes?: string) => void;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({
  project,
  allProjects,
  onBack,
  onUpdateStatus,
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "explainable-ai" | "compare" | "what-if" | "timeline"
  >("overview");

  const [investigationNotes, setInvestigationNotes] = useState<string>(
    project.investigationNotes || ""
  );
  const [currentStatus, setCurrentStatus] = useState<InvestigationStatus>(
    project.investigationStatus
  );
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string>("");

  const defaultChecklist = [
    { text: "Verify project expenditure documents & bank receipts", completed: true },
    { text: "Verify physical ground completion status via geo-tagged photos", completed: false },
    { text: "Check contractor allocation relationship across district", completed: true },
    { text: "Compare cost with peer group similar community halls", completed: true },
    { text: "Verify milestone disbursement records", completed: false },
  ];

  const [checklist, setChecklist] = useState<{ text: string; completed: boolean }[]>(
    project.checklist && project.checklist.length > 0 ? project.checklist : defaultChecklist
  );

  // Sync state if project changes
  useEffect(() => {
    setCurrentStatus(project.investigationStatus);
    setInvestigationNotes(project.investigationNotes || "");
    setChecklist(project.checklist && project.checklist.length > 0 ? project.checklist : defaultChecklist);
  }, [project.id, project.investigationStatus, project.investigationNotes]);

  const handleToggleChecklist = async (index: number) => {
    const updated = checklist.map((item, i) =>
      i === index ? { ...item, completed: !item.completed } : item
    );
    setChecklist(updated);
    project.checklist = updated;
    await apiService.updateInvestigationStatus(project.id, currentStatus, investigationNotes);
    onUpdateStatus(project.id, currentStatus, investigationNotes);
    setSaveSuccessMsg("✓ Auditor verification checklist updated!");
    setTimeout(() => setSaveSuccessMsg(""), 3000);
  };

  const handleStatusChange = async (newStatus: InvestigationStatus) => {
    setCurrentStatus(newStatus);
    project.investigationStatus = newStatus;
    await apiService.updateInvestigationStatus(project.id, newStatus, investigationNotes);
    onUpdateStatus(project.id, newStatus, investigationNotes);
    setSaveSuccessMsg(`✓ Investigation status updated to '${newStatus.replace("_", " ")}'!`);
    setTimeout(() => setSaveSuccessMsg(""), 3000);
  };

  const handleSaveNotes = async () => {
    await apiService.updateInvestigationStatus(project.id, currentStatus, investigationNotes);
    onUpdateStatus(project.id, currentStatus, investigationNotes);
    setSaveSuccessMsg("✓ Auditor inspection notes saved to system registry!");
    setTimeout(() => setSaveSuccessMsg(""), 3000);
  };

  const statusConfigs: {
    id: InvestigationStatus;
    label: string;
    color: string;
    activeBg: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "NOT_REVIEWED",
      label: "Not Reviewed",
      color: "text-slate-400 border-slate-700 hover:border-slate-500",
      activeBg: "bg-slate-800 text-slate-200 border-slate-600 shadow-md",
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    {
      id: "UNDER_REVIEW",
      label: "Under Review",
      color: "text-blue-400 border-blue-900/40 hover:border-blue-700",
      activeBg: "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-950/50",
      icon: <Search className="w-3.5 h-3.5" />,
    },
    {
      id: "VERIFIED",
      label: "Verified On-Site",
      color: "text-emerald-400 border-emerald-900/40 hover:border-emerald-700",
      activeBg: "bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-950/50",
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    {
      id: "ESCALATED",
      label: "Escalated for Audit",
      color: "text-red-400 border-red-900/40 hover:border-red-700",
      activeBg: "bg-red-600 text-white border-red-500 shadow-lg shadow-red-950/50",
      icon: <ShieldAlert className="w-3.5 h-3.5" />,
    },
    {
      id: "CLEARED",
      label: "Cleared / No Violation",
      color: "text-teal-400 border-teal-900/40 hover:border-teal-700",
      activeBg: "bg-teal-600 text-white border-teal-500 shadow-lg shadow-teal-950/50",
      icon: <CheckSquare className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action & Back Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Projects List
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => generateProjectPDFReport(project)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-950/50 transition active:scale-95"
          >
            <Download className="w-4 h-4" /> Export PDF Brief
          </button>
        </div>
      </div>

      {/* Global Success Banner */}
      {saveSuccessMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-1 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Project Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-md">
                {project.projectCode}
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                {project.district}, {project.state}
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 font-semibold">
                {project.workType}
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border uppercase ${
                currentStatus === 'ESCALATED' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
                currentStatus === 'UNDER_REVIEW' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                currentStatus === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                'bg-slate-800 text-slate-300 border-slate-700'
              }`}>
                Status: {currentStatus.replace("_", " ")}
              </span>
            </div>

            <h1 className="text-xl font-black text-white tracking-wide">
              {project.name}
            </h1>
            <p className="text-xs text-slate-400">{project.description}</p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">
                Sanctioned Budget
              </span>
              <span className="text-lg font-black text-white">
                {formatINR(project.sanctionedAmountLakhs)}
              </span>
            </div>

            <div className="text-right">
              <span
                className={`px-4 py-1.5 rounded-xl text-sm font-black inline-block shadow-lg ${getRiskBadgeClass(
                  project.riskScore.level
                )}`}
              >
                {project.riskScore.overallScore} / 100 Risk
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase block mt-1">
                {project.riskScore.level}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800 overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "overview"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            Investigation Overview
          </button>
          <button
            onClick={() => setActiveTab("explainable-ai")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "explainable-ai"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            Explainable AI ("Why Flagged?")
          </button>
          <button
            onClick={() => setActiveTab("compare")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "compare"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <GitCompare className="w-3.5 h-3.5 text-teal-400" />
            Peer Cost Compare
          </button>
          <button
            onClick={() => setActiveTab("what-if")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "what-if"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-blue-400" />
            What-If Simulator
          </button>
          <button
            onClick={() => setActiveTab("timeline")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "timeline"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-purple-400" />
            Milestone Timeline
          </button>
        </div>
      </div>

      {/* Tab Content Display */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column Key Metrics & Checklist */}
          <div className="lg:col-span-8 space-y-6">
            {/* Progress Mismatch Visual Card */}
            <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Progress vs Expenditure Analysis
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Ground Physical Progress</span>
                    <span className="text-emerald-400 font-mono">
                      {project.physicalProgress}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${project.physicalProgress}%` }}
                    />
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-300">Financial Release Progress</span>
                    <span className="text-amber-400 font-mono">
                      {project.financialProgress}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${project.financialProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Contractor Information */}
            <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                Contractor Entity Details
              </h3>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Vendor Name:</span>
                  <span className="font-bold text-white">{project.contractorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Contractor ID:</span>
                  <span className="font-mono text-slate-300">{project.contractorId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Work Status:</span>
                  <span className="font-bold text-orange-400">{project.status}</span>
                </div>
              </div>
            </div>

            {/* Interactive Investigation Checklist */}
            <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                  Recommended Auditor Verification Checklist
                </h3>
                <span className="text-[11px] text-slate-400 font-semibold">
                  {checklist.filter((i) => i.completed).length} / {checklist.length} Completed
                </span>
              </div>

              <div className="space-y-2">
                {checklist.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleToggleChecklist(idx)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-xs cursor-pointer transition select-none ${
                      item.completed
                        ? "bg-slate-950/50 border-slate-800/80 text-slate-400 hover:bg-slate-900/80"
                        : "bg-slate-950 border-slate-700/80 text-slate-200 hover:border-emerald-500/50 hover:bg-slate-900"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => {}} // handled by onClick
                      className="w-4.5 h-4.5 rounded accent-emerald-500 cursor-pointer shrink-0"
                    />
                    <span className={item.completed ? "line-through text-slate-500 font-normal" : "font-semibold"}>
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column Status Update & Notes */}
          <div className="lg:col-span-4 space-y-6">
            {/* Investigation Status Selector Panel */}
            <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Update Investigation Status
                </h3>
                <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                  {currentStatus.replace("_", " ")}
                </span>
              </div>

              <div className="space-y-2">
                {statusConfigs.map((cfg) => {
                  const isActive = currentStatus === cfg.id;
                  return (
                    <button
                      key={cfg.id}
                      onClick={() => handleStatusChange(cfg.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between border ${
                        isActive
                          ? cfg.activeBg
                          : `bg-slate-950 ${cfg.color}`
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {cfg.icon}
                        <span>{cfg.label}</span>
                      </div>
                      {isActive && (
                        <span className="flex items-center gap-1 text-[11px] font-extrabold bg-white/20 px-2 py-0.5 rounded">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Auditor Notes Area */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="text-xs font-bold text-slate-300 block">
                  Auditor Field Inspection Notes
                </label>
                <textarea
                  rows={4}
                  value={investigationNotes}
                  onChange={(e) => setInvestigationNotes(e.target.value)}
                  placeholder="Record ground inspection findings, document references, or escalation reasons..."
                  className="w-full p-3 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={handleSaveNotes}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition active:scale-95"
                >
                  Save Field Inspection Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "explainable-ai" && <AnomalyExplain project={project} />}
      {activeTab === "compare" && <ProjectCompare currentProject={project} allProjects={allProjects} />}
      {activeTab === "what-if" && <WhatIfSimulator project={project} allProjects={allProjects} />}
      {activeTab === "timeline" && <AnomalyTimeline project={project} />}
    </div>
  );
};

