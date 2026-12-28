import { Router } from "express";
import { DISTRICT_SUMMARIES, INITIAL_PROJECTS } from "../data/demoProjects";

export const anomaliesRouter = Router();

anomaliesRouter.get("/summary", (req, res) => {
  const critical = INITIAL_PROJECTS.filter((p) => p.riskScore.overallScore >= 81);
  const high = INITIAL_PROJECTS.filter(
    (p) => p.riskScore.overallScore >= 61 && p.riskScore.overallScore < 81
  );
  const medium = INITIAL_PROJECTS.filter(
    (p) => p.riskScore.overallScore >= 31 && p.riskScore.overallScore < 61
  );
  const low = INITIAL_PROJECTS.filter((p) => p.riskScore.overallScore < 31);

  res.json({
    totalProjects: INITIAL_PROJECTS.length,
    criticalCount: critical.length,
    highCount: high.length,
    mediumCount: medium.length,
    lowCount: low.length,
    districts: DISTRICT_SUMMARIES,
  });
});
