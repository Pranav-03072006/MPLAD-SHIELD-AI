import express from "express";
import cors from "cors";
import { projectsRouter } from "./routes/projects";
import { contractorsRouter } from "./routes/contractors";
import { anomaliesRouter } from "./routes/anomalies";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/projects", projectsRouter);
app.use("/api/contractors", contractorsRouter);
app.use("/api/anomalies", anomaliesRouter);

app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    system: "MPLAD-SHIELD AI Server",
    problemStatement: "SIH26102",
  });
});

app.listen(PORT, () => {
  console.log(`MPLAD-SHIELD AI Express Server running on http://localhost:${PORT}`);
});
