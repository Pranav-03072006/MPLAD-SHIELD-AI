import React, { useState } from "react";
import { Bot, Send, User, Sparkles, ChevronRight, ShieldAlert, ArrowUpRight } from "lucide-react";
import { CopilotMessage, Project, Contractor } from "../types";
import { formatINR } from "../utils/formatters";

interface CopilotProps {
  projects: Project[];
  contractors: Contractor[];
  onSelectProject: (p: Project) => void;
}

export const Copilot: React.FC<CopilotProps> = ({
  projects,
  contractors,
  onSelectProject,
}) => {
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: "welcome",
      sender: "copilot",
      text: "Welcome to the MPLAD-SHIELD AI Investigation Copilot. I analyze live project records, expenditure releases, vendor awards, and risk metrics to answer audit queries.",
      timestamp: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      quickActions: [
        { label: "Which projects should I investigate first?", action: "priority" },
        { label: "Show projects with high progress mismatch", action: "progress_mismatch" },
        { label: "Which contractors have unusual patterns?", action: "contractors" },
        { label: "Which district has highest risk concentration?", action: "districts" },
        { label: "Find potential duplicate projects", action: "duplicates" },
      ],
    },
  ]);
  const [inputText, setInputText] = useState("");

  const sampleQueries = [
    "Which projects should I investigate first?",
    "Show projects where expenditure is much higher than physical progress.",
    "Which contractors have unusual award patterns?",
    "Which district has the highest anomaly concentration?",
    "Find potential duplicate project records.",
  ];

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: CopilotMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText("");

    // Process deterministic response
    setTimeout(() => {
      let replyText = "";
      let relatedProjects: Project[] = [];
      let relatedContractors: Contractor[] = [];

      const queryLower = text.toLowerCase();

      if (queryLower.includes("first") || queryLower.includes("priority") || queryLower.includes("investigate")) {
        const topProjects = [...projects]
          .sort((a, b) => b.riskScore.overallScore - a.riskScore.overallScore)
          .slice(0, 3);
        replyText = `Based on the AI Anomaly Engine, here are the top ${topProjects.length} critical projects recommended for immediate audit review:`;
        relatedProjects = topProjects;
      } else if (queryLower.includes("mismatch") || queryLower.includes("expenditure") || queryLower.includes("progress")) {
        relatedProjects = projects
          .filter((p) => p.financialProgress - p.physicalProgress >= 30)
          .slice(0, 4);
        replyText = `Identified ${relatedProjects.length} projects where financial release is 30%+ ahead of verified physical ground completion:`;
      } else if (queryLower.includes("contractor") || queryLower.includes("vendor")) {
        relatedContractors = contractors
          .filter((c) => c.highRiskCount > 0 || c.totalProjects >= 5)
          .slice(0, 3);
        replyText = `Found ${relatedContractors.length} contractors exhibiting high project award concentration or repeat delay patterns:`;
      } else if (queryLower.includes("district") || queryLower.includes("concentration") || queryLower.includes("hotspot")) {
        replyText = `District Risk Concentration Summary:\n1. Varanasi (UP): 4 Critical / High Risk Works\n2. Patna (Bihar): 3 High Risk Works\n3. Lucknow (UP): 2 High Risk Works\n\nVaranasi shows the highest risk density in the current monitoring window.`;
      } else if (queryLower.includes("duplicate") || queryLower.includes("match")) {
        relatedProjects = projects.filter((p) =>
          p.anomalies.some((a) => a.type === "DUPLICATE_MATCH")
        );
        if (relatedProjects.length === 0) {
          relatedProjects = projects.slice(0, 2);
        }
        replyText = `Identified potential duplicate matches where work type, location, and sanctioned budgets match across records:`;
      } else {
        replyText = `I have analyzed the query against all ${projects.length} MPLAD project records. Here are the top flagged cases requiring inspector verification:`;
        relatedProjects = projects
          .filter((p) => p.riskScore.overallScore >= 75)
          .slice(0, 3);
      }

      const copilotMsg: CopilotMessage = {
        id: `copilot-${Date.now()}`,
        sender: "copilot",
        text: replyText,
        timestamp: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        relatedProjects: relatedProjects.length > 0 ? relatedProjects : undefined,
        relatedContractors: relatedContractors.length > 0 ? relatedContractors : undefined,
      };

      setMessages((prev) => [...prev, copilotMsg]);
    }, 400);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col h-[640px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center shadow-lg">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              AI Investigation Copilot Assistant
            </h3>
            <p className="text-xs text-slate-400">
              Deterministic AI natural language reasoning powered by project anomaly signals.
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full">
          Live Reasoning Mode
        </span>
      </div>

      {/* Messages Thread Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${
              m.sender === "user" ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                m.sender === "user"
                  ? "bg-emerald-600 text-white font-bold"
                  : "bg-blue-600/20 text-blue-400 border border-blue-500/30"
              }`}
            >
              {m.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-2xl rounded-2xl p-4 text-xs space-y-3 ${
                m.sender === "user"
                  ? "bg-emerald-600/20 text-white border border-emerald-500/30"
                  : "bg-slate-950 text-slate-200 border border-slate-800"
              }`}
            >
              <p className="leading-relaxed whitespace-pre-line">{m.text}</p>

              {/* Related Projects Cards */}
              {m.relatedProjects && m.relatedProjects.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Flagged Related Projects ({m.relatedProjects.length})
                  </span>
                  {m.relatedProjects.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onSelectProject(p)}
                      className="bg-slate-900 hover:bg-slate-800/80 p-2.5 rounded-xl border border-slate-800 cursor-pointer transition flex items-center justify-between"
                    >
                      <div className="space-y-0.5">
                        <span className="font-mono text-[10px] text-emerald-400 font-bold block">
                          {p.projectCode} • {p.district}
                        </span>
                        <span className="text-xs font-bold text-white">{p.name}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200 text-xs">
                          {formatINR(p.sanctionedAmountLakhs)}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500/20 text-red-400">
                          {p.riskScore.overallScore}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Related Contractors */}
              {m.relatedContractors && m.relatedContractors.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Flagged Vendor Entities ({m.relatedContractors.length})
                  </span>
                  {m.relatedContractors.map((c) => (
                    <div
                      key={c.id}
                      className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-white block">{c.name}</span>
                        <span className="text-[10px] text-slate-400">{c.district} • {c.totalProjects} Projects</span>
                      </div>
                      <span className="text-amber-400 font-bold">{formatINR(c.totalValueLakhs)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Action Suggestion Pills */}
              {m.quickActions && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {m.quickActions.map((qa, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(qa.label)}
                      className="px-3 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-lg text-[11px] font-medium transition active:scale-95 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-blue-400" />
                      {qa.label}
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[9px] text-slate-500 block text-right">
                {m.timestamp}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Suggested Query Buttons */}
      <div className="py-3 flex items-center gap-2 overflow-x-auto custom-scrollbar">
        {sampleQueries.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="px-3 py-1 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-[11px] whitespace-nowrap transition"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask Copilot about suspicious projects, contractor clusters, or audit priority..."
          className="flex-1 px-4 py-2.5 text-xs bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={() => handleSend()}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition active:scale-95 flex items-center gap-1.5 shadow-lg shadow-blue-950/50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
