import React, { useState, useRef } from "react";
import {
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Download,
  Trash2,
  RotateCcw,
  Zap,
  ShieldAlert,
  FileSearch,
  CheckSquare,
  AlertOctagon,
  ArrowRight,
  FileSpreadsheet,
  Database,
  HardDriveUpload,
} from "lucide-react";
import { apiService } from "../services/api";
import { Project } from "../types";

interface DataImportProps {
  onImportSuccess: () => void;
}

export const DataImport: React.FC<DataImportProps> = ({ onImportSuccess }) => {
  const sampleCSV = `projectCode,name,district,workType,sanctionedAmountLakhs,physicalProgress,financialProgress,contractorName
TEST-001,Test Community Hall,Test District,Infrastructure,10,40,95,Test Contractor
MPLAD-2024-UP-901,Construction of Community Solar Water Plant,Varanasi,Water Supply,22.5,40,92,Apex InfraTech Solutions Pvt Ltd
MPLAD-2024-BR-902,Primary School Classroom Additional Block,Patna,Education,18.0,85,88,Shree Ram Constructions`;

  const [csvText, setCsvText] = useState<string>(sampleCSV);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [importResult, setImportResult] = useState<{
    importedCount: number;
    anomalousCount: number;
    newProjects: Project[];
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [savedCount, setSavedCount] = useState<number>(0);

  React.useEffect(() => {
    apiService.getProjects().then((projs) => setSavedCount(projs.length));
  }, [importResult]);

  const handleDownloadSample = () => {
    const blob = new Blob([sampleCSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Sample_MPLAD_Project_Data.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setErrorMsg("");
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        setCsvText(content);
      }
    };
    reader.onerror = () => {
      setErrorMsg("Failed to read selected CSV file. Please check file permissions.");
    };
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    setCsvText(sampleCSV);
    setUploadedFileName("");
    setErrorMsg("");
    setImportResult(null);
  };

  const handleClearText = () => {
    setCsvText("");
    setUploadedFileName("");
    setErrorMsg("");
    setImportResult(null);
  };

  const handleResetData = async () => {
    if (window.confirm("Are you sure you want to reset stored projects to original demo baseline?")) {
      await apiService.resetToDemoData();
      onImportSuccess();
      setImportResult(null);
      setErrorMsg("");
      alert("Projects reset to original demo data!");
    }
  };

  const handleProcessImport = async () => {
    if (!csvText.trim()) {
      setErrorMsg("CSV text is empty. Please choose a CSV file or paste project CSV data.");
      setImportResult(null);
      return;
    }

    setIsProcessing(true);
    setErrorMsg("");
    setImportResult(null);

    try {
      const res = await apiService.importProjectsFromCSV(csvText);
      setImportResult({
        importedCount: res.importedCount,
        anomalousCount: res.anomalousCount,
        newProjects: res.newProjects,
      });
      // Notify parent to refresh list
      onImportSuccess();
    } catch (e: any) {
      console.error("CSV Import Error:", e);
      setErrorMsg(e.message || "Failed to process CSV payload. Please check your data format.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getRiskBadgeStyle = (level: string) => {
    switch (level) {
      case "CRITICAL":
        return "bg-rose-500/20 text-rose-300 border-rose-500/40";
      case "HIGH":
        return "bg-orange-500/20 text-orange-300 border-orange-500/40";
      case "MEDIUM":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      default:
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    }
  };

  const getRecommendedAction = (proj: Project): string => {
    const gap = proj.financialProgress - proj.physicalProgress;
    if (gap >= 35) {
      return "Investigate supporting expenditure/progress records immediately: Issue halt notice on further tranche releases, conduct physical ground measurement, and audit Measurement Book (MB) entries against released funds.";
    }
    if (gap >= 20) {
      return "Hold pending tranche release until site engineer submits verified geotagged physical progress photographs.";
    }
    if (proj.riskScore.overallScore >= 61) {
      return "Initiate joint technical review of contractor records and physical progress.";
    }
    return "Standard audit: Routine progress monitoring. No immediate field escalation required.";
  };

  const getExplanation = (proj: Project): string => {
    const gap = proj.financialProgress - proj.physicalProgress;
    if (gap > 0) {
      return `Financial progress (${proj.financialProgress}%) is substantially ahead of physical progress (${proj.physicalProgress}%), creating an unverified progress gap of +${gap.toFixed(0)}%. Additionally, ₹${proj.actualExpenditureLakhs} Lakh of total ₹${proj.sanctionedAmountLakhs} Lakh budget has been disbursed.`;
    }
    return `Physical progress (${proj.physicalProgress}%) is closely aligned with financial disbursements (${proj.financialProgress}%).`;
  };

  return (
    <div className="space-y-6">
      {/* Input Control Box */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-emerald-400" />
              MPLAD Project CSV Data Import & Dynamic Anomaly Engine
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Edit, paste, or modify custom project CSV payload to execute real-time AI risk scoring and anomaly signal detection.
            </p>
          </div>

          <button
            onClick={handleDownloadSample}
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold transition shrink-0 self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" /> Download Sample CSV
          </button>
        </div>

        {/* Storage Saved Verification Card */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold text-slate-100 block">System Storage Location & Live Status:</span>
              <span className="text-[11px] text-slate-400 font-mono">
                Browser LocalStorage (Key: <code className="text-emerald-300 font-bold">mplad_shield_projects_v1</code>)
              </span>
            </div>
          </div>
          <div className="shrink-0">
            <span className="text-xs font-black text-emerald-400 bg-emerald-950/80 px-3 py-1.5 rounded-lg border border-emerald-500/30 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{savedCount} Projects Stored & Active</span>
            </span>
          </div>
        </div>

        {/* File Dropzone & Picker Button */}
        <div className="bg-slate-950 p-4 rounded-xl border border-dashed border-emerald-500/40 text-center space-y-2">
          <input
            type="file"
            accept=".csv,.txt"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="flex items-center justify-center gap-2">
            <HardDriveUpload className="w-6 h-6 text-emerald-400" />
            <span className="text-xs font-bold text-white">Upload CSV File From Device</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Click button below to browse and upload a <code>.csv</code> file from your computer/device. Uploaded data is automatically saved persistently!
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Browse & Upload .CSV File
            </button>
            {uploadedFileName && (
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-3 py-1.5 rounded-lg border border-emerald-500/30 font-bold">
                ✓ Loaded: {uploadedFileName}
              </span>
            )}
          </div>
        </div>

        {/* CSV Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-300 block">
              Editable CSV Data Content:
            </label>
            <span className="text-[11px] text-slate-500 font-mono">
              Headers: projectCode, name, district, workType, sanctionedAmountLakhs, physicalProgress, financialProgress, contractorName
            </span>
          </div>

          <textarea
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            readOnly={false}
            placeholder="projectCode,name,district,workType,sanctionedAmountLakhs,physicalProgress,financialProgress,contractorName..."
            className="w-full p-4 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-emerald-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500 leading-relaxed shadow-inner"
          />
        </div>

        {/* Buttons Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleLoadSample}
              type="button"
              className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition border border-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
              Load Sample Payload
            </button>

            <button
              onClick={handleClearText}
              type="button"
              className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-400 transition border border-rose-900/40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Text
            </button>

            <button
              onClick={handleResetData}
              type="button"
              className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 transition border border-slate-800"
              title="Reset projects to original demo baseline"
            >
              <Database className="w-3.5 h-3.5 text-amber-400" />
              Reset Demo Baseline
            </button>
          </div>

          <button
            onClick={handleProcessImport}
            disabled={isProcessing}
            type="button"
            className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/50 transition active:scale-95 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Executing AI Anomaly Engine...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-emerald-200" />
                Run Anomaly Engine on Data
              </>
            )}
          </button>
        </div>

        {/* Loading Banner */}
        {isProcessing && (
          <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-xs flex items-center gap-3 animate-pulse">
            <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin shrink-0" />
            <div>
              <div className="font-bold text-emerald-200">Processing CSV & Calculating Risk Scores...</div>
              <div className="text-[11px] text-slate-400">Analyzing physical progress vs financial releases, cost ratios, timeline extensions, and duplicate records.</div>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl text-xs flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-red-200">CSV Import & Anomaly Scan Failed</div>
              <div className="mt-0.5">{errorMsg}</div>
            </div>
          </div>
        )}

        {/* Success Summary Banner */}
        {importResult && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-xs space-y-1">
            <div className="flex items-center gap-2 font-bold text-emerald-200 text-sm">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
              Data Import & Dynamic Anomaly Engine Execution Completed Successfully!
            </div>
            <p className="text-slate-300">
              Successfully parsed <span className="font-bold text-white">{importResult.importedCount}</span> project record(s). Identified <span className="font-bold text-amber-300">{importResult.anomalousCount}</span> anomalous record(s). Dashboard metrics and investigation queue have been updated.
            </p>
          </div>
        )}
      </div>

      {/* Dynamic Results Display Section */}
      {importResult && importResult.newProjects.length > 0 && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Anomaly Detection Results ({importResult.newProjects.length} Projects Analyzed)
            </h4>
            <span className="text-xs text-slate-400 font-mono">
              Live AI Anomaly Output
            </span>
          </div>

          <div className="space-y-6">
            {importResult.newProjects.map((proj) => {
              const progressGap = proj.financialProgress - proj.physicalProgress;
              const hasProgressMismatch = progressGap >= 15;

              return (
                <div
                  key={proj.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-inner"
                >
                  {/* Header: Project Code & Name */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-700/50">
                          Project: {proj.projectCode}
                        </span>
                        <h5 className="font-bold text-slate-100 text-base">{proj.name}</h5>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        District: <span className="text-slate-200 font-semibold">{proj.district}</span> | Work Type: <span className="text-slate-200 font-semibold">{proj.workType}</span> | Contractor: <span className="text-slate-200 font-semibold">{proj.contractorName}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sanctioned Cost</div>
                        <div className="text-sm font-bold text-slate-100">₹{proj.sanctionedAmountLakhs} Lakh</div>
                      </div>

                      <div className={`px-4 py-2 rounded-xl border text-xs font-black tracking-wide ${getRiskBadgeStyle(proj.riskScore.level)}`}>
                        Risk Score: {proj.riskScore.overallScore}/100 | Risk Level: {proj.riskScore.level}
                      </div>
                    </div>
                  </div>

                  {/* Progress Mismatch Explicit Card */}
                  <div className={`p-4 rounded-xl border ${hasProgressMismatch ? "bg-amber-950/30 border-amber-500/40" : "bg-slate-900/60 border-slate-800"}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                        <FileSearch className={`w-4 h-4 ${hasProgressMismatch ? "text-amber-400" : "text-emerald-400"}`} />
                        Progress vs Financial Disbursement Status
                      </span>
                      {hasProgressMismatch ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          Detected Anomaly: Progress Mismatch (Gap: +{progressGap.toFixed(0)}%)
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          BALANCED PROGRESS
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-1">
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[11px] font-bold uppercase">Physical Progress</span>
                        <span className="text-base font-extrabold text-slate-100">{proj.physicalProgress}%</span>
                        <span className="text-[10px] text-slate-500 block">Ground verified completion</span>
                      </div>

                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[11px] font-bold uppercase">Financial Progress</span>
                        <span className="text-base font-extrabold text-amber-300">{proj.financialProgress}%</span>
                        <span className="text-[10px] text-slate-500 block">Released funds (₹{proj.actualExpenditureLakhs} Lakh)</span>
                      </div>

                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <span className="text-slate-400 block text-[11px] font-bold uppercase">Progress Mismatch Gap</span>
                        <span className={`text-base font-extrabold ${progressGap > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                          {progressGap > 0 ? `+${progressGap.toFixed(0)}%` : `${progressGap.toFixed(0)}%`}
                        </span>
                        <span className="text-[10px] text-slate-500 block">Disbursement vs Ground delta</span>
                      </div>
                    </div>
                  </div>

                  {/* Explanation & Recommended Action Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Explanation */}
                    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-1.5">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <AlertOctagon className="w-4 h-4 text-emerald-400" />
                        Explanation
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {getExplanation(proj)}
                      </p>
                    </div>

                    {/* Recommended Action */}
                    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-1.5">
                      <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <CheckSquare className="w-4 h-4 text-amber-400" />
                        Recommended Action
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {getRecommendedAction(proj)}
                      </p>
                    </div>
                  </div>

                  {/* Detected Anomalies Signals List */}
                  <div className="space-y-2 pt-1">
                    <span className="text-xs font-bold text-slate-300 block uppercase tracking-wider">
                      Detected Anomalies ({proj.anomalies.length}):
                    </span>

                    {proj.anomalies.length > 0 ? (
                      <div className="space-y-2">
                        {proj.anomalies.map((anom, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                                <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                {anom.title} (+{anom.contribution} pts)
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskBadgeStyle(anom.severity)}`}>
                                {anom.severity}
                              </span>
                            </div>

                            <p className="text-slate-300 text-xs">{anom.description}</p>
                            <div className="text-[11px] font-mono bg-slate-950/80 p-2 rounded-lg border border-slate-800/80 text-emerald-400">
                              <span className="text-slate-500 font-sans font-bold">Evidence: </span>
                              {anom.evidence}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs text-emerald-400 bg-emerald-950/30 border border-emerald-800/30 rounded-xl p-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        No critical anomaly signals detected. Project metrics are within normal parameters.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
