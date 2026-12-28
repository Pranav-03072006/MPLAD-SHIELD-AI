import React, { useEffect, useState } from "react";
import { Sidebar, NavTab } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { ProjectsList } from "./components/ProjectsList";
import { PriorityQueue } from "./components/PriorityQueue";
import { AnomalyExplain } from "./components/AnomalyExplain";
import { ContractorGraph } from "./components/ContractorGraph";
import { GeoMap } from "./components/GeoMap";
import { ProjectCompare } from "./components/ProjectCompare";
import { WhatIfSimulator } from "./components/WhatIfSimulator";
import { Copilot } from "./components/Copilot";
import { Reports } from "./components/Reports";
import { DataImport } from "./components/DataImport";
import { ProjectDetail } from "./components/ProjectDetail";
import { Contractor, DistrictSummary, InvestigationStatus, Project } from "./types";
import { apiService } from "./services/api";

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [projects, setProjects] = useState<Project[]>([]);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [districts, setDistricts] = useState<DistrictSummary[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("mplad_theme") !== "light";
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.remove("light-theme");
      document.documentElement.classList.add("dark");
      localStorage.setItem("mplad_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light-theme");
      localStorage.setItem("mplad_theme", "light");
    }
  }, [isDarkMode]);

  const loadData = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const pList = await apiService.getProjects();
      const cList = await apiService.getContractors();
      const dList = await apiService.getDistrictSummaries();
      setProjects(pList);
      setContractors(cList);
      setDistricts(dList);
    } catch (err) {
      console.error("Data load failed:", err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleSelectProject = (proj: Project) => {
    setSelectedProject(proj);
  };

  const handleUpdateStatus = (
    id: string,
    status: InvestigationStatus,
    notes?: string
  ) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, investigationStatus: status, investigationNotes: notes } : p
      )
    );
    if (selectedProject && selectedProject.id === id) {
      setSelectedProject((prev) =>
        prev ? { ...prev, investigationStatus: status, investigationNotes: notes } : prev
      );
    }
  };

  // Filtered projects by search query
  const filteredProjects = projects.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.projectCode.toLowerCase().includes(q) ||
      p.district.toLowerCase().includes(q) ||
      p.contractorName.toLowerCase().includes(q) ||
      p.workType.toLowerCase().includes(q)
    );
  });

  const criticalCount = projects.filter(
    (p) => p.riskScore && p.riskScore.overallScore >= 81
  ).length;

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setSelectedProject(null);
          setActiveTab(tab);
        }}
        criticalCount={criticalCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalProjectsCount={projects.length}
          criticalCount={criticalCount}
          projects={projects}
          onSelectProject={handleSelectProject}
          onNavigateTab={(tab) => {
            setSelectedProject(null);
            setActiveTab(tab);
          }}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        />

        <main className="flex-1 p-6 overflow-y-auto">
          {loading ? (
            <div className="flex h-96 items-center justify-center text-slate-400">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className="w-4 h-4 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                Loading MPLAD-SHIELD AI Anomaly Monitoring Data...
              </div>
            </div>
          ) : selectedProject ? (
            <ProjectDetail
              project={selectedProject}
              allProjects={projects}
              onBack={() => setSelectedProject(null)}
              onUpdateStatus={handleUpdateStatus}
            />
          ) : (
            <>
              {activeTab === "dashboard" && (
                <Dashboard
                  projects={filteredProjects}
                  onSelectProject={handleSelectProject}
                  onNavigateTab={setActiveTab}
                />
              )}
              {activeTab === "projects" && (
                <ProjectsList
                  projects={filteredProjects}
                  onSelectProject={handleSelectProject}
                />
              )}
              {activeTab === "investigation-queue" && (
                <PriorityQueue
                  projects={filteredProjects}
                  onSelectProject={handleSelectProject}
                />
              )}
              {activeTab === "risk-analysis" && (
                <AnomalyExplain
                  project={filteredProjects[0] || projects[0]}
                />
              )}
              {activeTab === "contractors" && (
                <ContractorGraph
                  contractors={contractors}
                  projects={filteredProjects}
                  onSelectProject={handleSelectProject}
                />
              )}
              {activeTab === "anomaly-map" && (
                <GeoMap
                  projects={filteredProjects}
                  districtSummaries={districts}
                  onSelectProject={handleSelectProject}
                />
              )}
              {activeTab === "project-compare" && (
                <ProjectCompare
                  currentProject={filteredProjects[0] || projects[0]}
                  allProjects={projects}
                />
              )}
              {activeTab === "what-if" && (
                <WhatIfSimulator
                  project={filteredProjects[0] || projects[0]}
                  allProjects={projects}
                />
              )}
              {activeTab === "copilot" && (
                <Copilot
                  projects={filteredProjects}
                  contractors={contractors}
                  onSelectProject={handleSelectProject}
                />
              )}
              {activeTab === "reports" && <Reports projects={filteredProjects} />}
              {activeTab === "data-import" && (
                <DataImport onImportSuccess={loadData} />
              )}
              {activeTab === "settings" && (
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <h3 className="text-base font-bold text-white">
                    Governance & Threshold Settings
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Configure anomaly sensitivity weights, variance thresholds & notification Webhooks.
                  </p>
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-emerald-400 font-mono">
                    ✓ AI Anomaly Engine Weight Configuration: Standard Baseline
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
