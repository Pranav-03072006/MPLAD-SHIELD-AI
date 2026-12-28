import { Project } from "../types";
import { formatINR } from "../utils/formatters";

export function generateProjectPDFReport(project: Project): void {
  const content = `
================================================================================
                    MPLAD-SHIELD AI INVESTIGATION REPORT
================================================================================

DOCUMENT STATUS: OFFICIAL AUDIT & INVESTIGATION BRIEF
GENERATED AT: ${new Date().toLocaleString("en-IN")}
PROJECT CODE: ${project.projectCode}
PROJECT NAME: ${project.name}

--------------------------------------------------------------------------------
1. PROJECT METRICS SUMMARY
--------------------------------------------------------------------------------
District / State: ${project.district}, ${project.state}
Work Category: ${project.workType}
Sanctioned Cost: ${formatINR(project.sanctionedAmountLakhs)}
Actual Expenditure: ${formatINR(project.actualExpenditureLakhs)}
Physical Progress: ${project.physicalProgress}%
Financial Progress: ${project.financialProgress}%
Contractor Name: ${project.contractorName}
Status: ${project.status}

--------------------------------------------------------------------------------
2. AI RISK ASSESSMENT & SCORE
--------------------------------------------------------------------------------
OVERALL AI RISK SCORE: ${project.riskScore.overallScore} / 100
RISK CLASSIFICATION: ${project.riskScore.level}
INVESTIGATION STATUS: ${project.investigationStatus}

FACTOR SCORE BREAKDOWN:
- Cost Anomaly Contribution: +${project.riskScore.factors.costScore}
- Progress Mismatch Contribution: +${project.riskScore.factors.progressMismatchScore}
- Contractor Pattern Contribution: +${project.riskScore.factors.contractorScore}
- Timeline Delay Contribution: +${project.riskScore.factors.timelineScore}
- Payment Discrepancy Contribution: +${project.riskScore.factors.paymentScore}

--------------------------------------------------------------------------------
3. DETECTED ANOMALIES & EVIDENTIARY SIGNALS
--------------------------------------------------------------------------------
${
  project.anomalies.length > 0
    ? project.anomalies
        .map(
          (a, i) =>
            `[${i + 1}] ${a.title} (${a.severity})\n    Severity Contribution: +${a.contribution}\n    Description: ${a.description}\n    Evidence: ${a.evidence}\n    Peer Comparison: ${a.comparison}\n`
        )
        .join("\n")
    : "No critical anomaly signals detected."
}

--------------------------------------------------------------------------------
4. RECOMMENDED INVESTIGATIVE CHECKS
--------------------------------------------------------------------------------
1. Verify physical ground completion via geo-tagged imagery and MB-Book entry.
2. Cross-check vendor invoices against sanctioned BOQ rate list.
3. Inspect contractor project awards across district for concentration risk.
4. Compare unit cost against peer group average for similar ${project.workType} works.
5. Audit stage-wise disbursement releases against verified progress certificates.

--------------------------------------------------------------------------------
5. LEGAL DISCLAIMER & GOVERNANCE NOTICE
--------------------------------------------------------------------------------
IMPORTANT NOTICE:
AI-generated risk assessment is for investigative assistance and does not 
establish fraud or wrongdoing. Final determination must be made by authorized
human audit inspectors upon physical ground verification.

================================================================================
                           END OF INVESTIGATION BRIEF
================================================================================
  `;

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `MPLAD_Shield_Report_${project.projectCode}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
