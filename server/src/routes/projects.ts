import { Router } from "express";
import {
  DEMO_CONTRACTORS,
  DISTRICT_SUMMARIES,
  INITIAL_PROJECTS,
} from "../data/demoProjects";
import { computeProjectAnomaliesServer } from "../utils/anomalyEngine";
import { Project } from "../../../shared/types";

export const projectsRouter = Router();

projectsRouter.get("/", (req, res) => {
  res.json(INITIAL_PROJECTS);
});

projectsRouter.get("/:id", (req, res) => {
  const proj = INITIAL_PROJECTS.find(
    (p) => p.id === req.params.id || p.projectCode === req.params.id
  );
  if (!proj) return res.status(404).json({ error: "Project not found" });
  res.json(proj);
});

projectsRouter.patch("/:id/investigation", (req, res) => {
  const proj = INITIAL_PROJECTS.find((p) => p.id === req.params.id);
  if (!proj) return res.status(404).json({ error: "Project not found" });

  const { status, notes } = req.body;
  if (status) proj.investigationStatus = status;
  if (notes) proj.investigationNotes = notes;

  res.json(proj);
});

projectsRouter.post("/import", (req, res) => {
  try {
    const { csvContent } = req.body;
    if (!csvContent || typeof csvContent !== "string") {
      return res.status(400).json({ error: "Missing or invalid csvContent in request body." });
    }

    const rawLines = csvContent.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
    if (rawLines.length === 0) {
      return res.status(400).json({ error: "CSV content is empty. Please enter valid CSV project data." });
    }
    if (rawLines.length === 1) {
      return res.status(400).json({ error: "Invalid CSV format: file contains only a header row with no project data." });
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
        return res.status(400).json({ error: `Row ${i + 1}: Invalid sanctioned amount '${rawSanctioned}'. Must be a valid number.` });
      }

      const rawPhysical = cols[idxPhysical];
      const physical = parseFloat(rawPhysical);
      if (isNaN(physical) || physical < 0 || physical > 100) {
        return res.status(400).json({ error: `Row ${i + 1}: Invalid physical progress '${rawPhysical}'. Must be a number between 0 and 100.` });
      }

      const rawFinancial = cols[idxFinancial];
      const financial = parseFloat(rawFinancial);
      if (isNaN(financial) || financial < 0 || financial > 100) {
        return res.status(400).json({ error: `Row ${i + 1}: Invalid financial progress '${rawFinancial}'. Must be a number between 0 and 100.` });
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

      const { riskScore, anomalies } = computeProjectAnomaliesServer(
        rawProj,
        [...newProjects, ...INITIAL_PROJECTS],
        DEMO_CONTRACTORS
      );

      const fullProj: Project = {
        ...rawProj,
        riskScore,
        anomalies,
      } as Project;

      newProjects.push(fullProj);
    }

    if (newProjects.length === 0) {
      return res.status(400).json({ error: "No valid project records found in CSV." });
    }

    INITIAL_PROJECTS.unshift(...newProjects);

    const anomalousCount = newProjects.filter((p) => p.riskScore.overallScore >= 31).length;

    return res.json({
      importedCount: newProjects.length,
      anomalousCount,
      newProjects,
    });
  } catch (err: any) {
    console.error("CSV import error:", err);
    return res.status(500).json({ error: err.message || "Failed to process CSV import." });
  }
});

