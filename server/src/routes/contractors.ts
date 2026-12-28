import { Router } from "express";
import { DEMO_CONTRACTORS } from "../data/demoProjects";

export const contractorsRouter = Router();

contractorsRouter.get("/", (req, res) => {
  res.json(DEMO_CONTRACTORS);
});

contractorsRouter.get("/:id", (req, res) => {
  const contractor = DEMO_CONTRACTORS.find((c) => c.id === req.params.id);
  if (!contractor) return res.status(404).json({ error: "Contractor not found" });
  res.json(contractor);
});
