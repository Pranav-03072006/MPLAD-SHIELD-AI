import {
  Contractor,
  DistrictSummary,
  InvestigationStatus,
  Project,
  WhatIfInput,
  WhatIfResult,
} from "../types";
import {
  DEMO_CONTRACTORS,
  DISTRICT_SUMMARIES,
  INITIAL_PROJECTS,
} from "../../../server/src/data/demoProjects";
import {
  computeProjectAnomalies,
  simulateWhatIf,
} from "../utils/anomalyEngine";

const STORAGE_KEY = "mplad_shield_projects_v1";

class ApiService {
  private projects: Project[] = [];
  private contractors: Contractor[] = [...DEMO_CONTRACTORS];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.projects = parsed;
          return;
        }
      }
    } catch (e) {
      console.error("Failed to load projects from localStorage:", e);
    }
    this.projects = [...INITIAL_PROJECTS];
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
    } catch (e) {
      console.error("Failed to save projects to localStorage:", e);
    }
  }

  async resetToDemoData(): Promise<Project[]> {
    this.projects = [...INITIAL_PROJECTS];
    this.saveToStorage();
    return this.projects;
  }

  async getProjects(): Promise<Project[]> {
    return this.projects;
  }

  async getProjectById(id: string): Promise<Project | undefined> {
    return this.projects.find((p) => p.id === id || p.projectCode === id);
  }

  async updateInvestigationStatus(
    projectId: string,
    status: InvestigationStatus,
    notes?: string
  ): Promise<Project> {
    const proj = this.projects.find((p) => p.id === projectId);
    if (!proj) throw new Error("Project not found");

    proj.investigationStatus = status;
    if (notes) proj.investigationNotes = notes;

    this.saveToStorage();
    return proj;
  }

  async getContractors(): Promise<Contractor[]> {
    return this.contractors;
  }

  async getDistrictSummaries(): Promise<DistrictSummary[]> {
    return DISTRICT_SUMMARIES;
  }

  async runWhatIfSimulation(input: WhatIfInput): Promise<WhatIfResult> {
    const proj = this.projects.find((p) => p.id === input.projectId);
    if (!proj) throw new Error("Project not found for simulation");

    return simulateWhatIf(proj, input, this.projects, this.contractors);
  }

  async importProjectsFromCSV(csvContent: string): Promise<{
    importedCount: number;
    anomalousCount: number;
    newProjects: Project[];
  }> {
    const rawLines = csvContent.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
    if (rawLines.length === 0) {
      throw new Error("CSV input is empty. Please paste or upload valid CSV project data.");
    }
    if (rawLines.length === 1) {
      throw new Error("Invalid CSV format: file contains only a header row with no project data.");
    }

    const headers = rawLines[0].split(",").map((h) => h.trim().toLowerCase());

    const getColIndex = (keywords: string[], fallbackIdx: number): number => {
      const idx = headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));
      return idx !== -1 ? idx : fallbackIdx;
    };

    const idxCode = getColIndex(["code", "id"], 0);
    const idxName = getColIndex(["name", "title"], 1);
    const idxDistrict = getColIndex(["district", "location"], 2);
    const idxWorkType = getColIndex(["worktype", "type", "category"], 3);
    const idxSanctioned = getColIndex(["sanctioned", "amount", "budget", "cost"], 4);
    const idxPhysical = getColIndex(["physical"], 5);
    const idxFinancial = getColIndex(["financial", "fund"], 6);
    const idxContractor = getColIndex(["contractor", "vendor"], 7);

    const newProjects: Project[] = [];

    for (let i = 1; i < rawLines.length; i++) {
      const cols = rawLines[i].split(",").map((c) => c.trim());
      if (cols.length < 2) continue;

      const code = cols[idxCode] || `MPLAD-2024-CSV-${i}`;
      const name = cols[idxName] || `CSV Imported Work #${i}`;
      const district = cols[idxDistrict] || "Varanasi";
      const workType = cols[idxWorkType] || "Community Infrastructure";

      const rawSanctioned = cols[idxSanctioned];
      const sanctioned = parseFloat(rawSanctioned);
      if (isNaN(sanctioned)) {
        throw new Error(`Row ${i + 1}: Invalid sanctioned amount '${rawSanctioned}'. Must be a valid number.`);
      }

      const rawPhysical = cols[idxPhysical];
      const physical = parseFloat(rawPhysical);
      if (isNaN(physical) || physical < 0 || physical > 100) {
        throw new Error(`Row ${i + 1}: Invalid physical progress '${rawPhysical}'. Must be a number between 0 and 100.`);
      }

      const rawFinancial = cols[idxFinancial];
      const financial = parseFloat(rawFinancial);
      if (isNaN(financial) || financial < 0 || financial > 100) {
        throw new Error(`Row ${i + 1}: Invalid financial progress '${rawFinancial}'. Must be a number between 0 and 100.`);
      }

      const contractorName = cols[idxContractor] || "Unassigned Contractor";
      const actualExp = parseFloat(((sanctioned * financial) / 100).toFixed(2));

      const rawProj: Partial<Project> = {
        id: `csv-${Date.now()}-${i}`,
        projectCode: code,
        name,
        description: "Imported from custom CSV audit upload payload.",
        district,
        state: "Uttar Pradesh",
        workType,
        sanctionedAmountLakhs: sanctioned,
        estimatedCostLakhs: sanctioned,
        actualExpenditureLakhs: actualExp,
        physicalProgress: physical,
        financialProgress: financial,
        startDate: new Date().toISOString().split("T")[0],
        expectedCompletion: new Date(Date.now() + 180 * 86400000)
          .toISOString()
          .split("T")[0],
        status: financial - physical > 25 ? "DELAYED" : "IN_PROGRESS",
        latitude: 25.3176 + (Math.random() - 0.5) * 0.1,
        longitude: 82.9739 + (Math.random() - 0.5) * 0.1,
        contractorId: `c-csv-${i}`,
        contractorName,
        revisionCount: financial - physical > 30 ? 2 : 1,
        investigationStatus: "NOT_REVIEWED",
      };

      const { riskScore, anomalies } = computeProjectAnomalies(
        rawProj,
        [...newProjects, ...this.projects],
        this.contractors
      );

      const fullProj: Project = {
        ...rawProj,
        riskScore,
        anomalies,
      } as Project;

      newProjects.push(fullProj);
    }

    if (newProjects.length === 0) {
      throw new Error("No valid project records found in the provided CSV data.");
    }

    this.projects = [...newProjects, ...this.projects];
    this.saveToStorage();

    const anomalousCount = newProjects.filter(
      (p) => p.riskScore.overallScore >= 31
    ).length;

    return {
      importedCount: newProjects.length,
      anomalousCount,
      newProjects,
    };
  }
}

export const apiService = new ApiService();
