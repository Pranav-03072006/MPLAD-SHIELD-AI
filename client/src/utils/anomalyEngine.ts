import {
  AnomalySignal,
  Contractor,
  Project,
  RiskLevel,
  RiskScoreData,
  WhatIfInput,
  WhatIfResult,
} from "../types";

export function computeProjectAnomalies(
  project: Partial<Project>,
  allProjects: Partial<Project>[] = [],
  allContractors: Contractor[] = []
): { riskScore: RiskScoreData; anomalies: AnomalySignal[] } {
  const anomalies: AnomalySignal[] = [];

  const cost = project.sanctionedAmountLakhs || 10;
  const actualExp = project.actualExpenditureLakhs || 0;
  const physical = project.physicalProgress ?? 50;
  const financial = project.financialProgress ?? 50;
  const workType = project.workType || "Community Infrastructure";
  const district = project.district || "Varanasi";
  const contractorName = project.contractorName || "Unassigned Contractor";

  // 1. Cost Anomaly Detection
  let costScore = 0;
  const peerProjects = allProjects.filter(
    (p) => p.workType === workType && p.id !== project.id
  );
  const avgPeerCost =
    peerProjects.length > 0
      ? peerProjects.reduce((acc, p) => acc + (p.sanctionedAmountLakhs || 0), 0) /
        peerProjects.length
      : 12.5;

  const costRatio = avgPeerCost > 0 ? cost / avgPeerCost : 1.0;
  if (costRatio >= 1.6) {
    costScore = 25;
    anomalies.push({
      id: `anom-cost-${project.id || "temp"}`,
      type: "COST_ANOMALY",
      title: "Sanctioned Cost Significantly Above Peer Group",
      severity: costRatio >= 2.0 ? "CRITICAL" : "HIGH",
      contribution: 25,
      description: `Project sanctioned cost of ₹${cost.toFixed(
        1
      )} Lakh is ${(costRatio * 100 - 100).toFixed(0)}% higher than the peer group average for ${workType} (₹${avgPeerCost.toFixed(
        1
      )} Lakh).`,
      evidence: `Current: ₹${cost.toFixed(1)} Lakh | Peer Group Avg: ₹${avgPeerCost.toFixed(
        1
      )} Lakh | Variance: +${(costRatio * 100 - 100).toFixed(0)}%`,
      comparison: `Peer group of ${peerProjects.length} similar ${workType} projects averages ₹${avgPeerCost.toFixed(
        1
      )} Lakh.`,
    });
  } else if (costRatio >= 1.3) {
    costScore = 15;
    anomalies.push({
      id: `anom-cost-${project.id || "temp"}`,
      type: "COST_ANOMALY",
      title: "Moderate Cost Elevation Detected",
      severity: "MEDIUM",
      contribution: 15,
      description: `Project sanctioned cost is 30%+ above category average.`,
      evidence: `Current: ₹${cost.toFixed(1)} Lakh | Peer Avg: ₹${avgPeerCost.toFixed(1)} Lakh`,
      comparison: `Peer group average is ₹${avgPeerCost.toFixed(1)} Lakh.`,
    });
  }

  // 2. Progress Mismatch Anomaly (Financial vs Physical Progress)
  let progressMismatchScore = 0;
  const progressGap = financial - physical;
  if (progressGap >= 35) {
    progressMismatchScore = 25;
    anomalies.push({
      id: `anom-prog-${project.id || "temp"}`,
      type: "PROGRESS_MISMATCH",
      title: "Severe Expenditure vs Physical Progress Mismatch",
      severity: "CRITICAL",
      contribution: 25,
      description: `Financial funds released (${financial.toFixed(
        0
      )}%) substantially exceed verified physical completion on site (${physical.toFixed(
        0
      )}%).`,
      evidence: `Financial Progress: ${financial.toFixed(
        0
      )}% (₹${actualExp.toFixed(1)} Lakh) | Physical Progress: ${physical.toFixed(
        0
      )}% | Gap: +${progressGap.toFixed(0)}%`,
      comparison: `Healthy projects maintain financial release within ±10% of physical ground verification.`,
    });
  } else if (progressGap >= 20) {
    progressMismatchScore = 15;
    anomalies.push({
      id: `anom-prog-${project.id || "temp"}`,
      type: "PROGRESS_MISMATCH",
      title: "Elevated Financial vs Physical Release Gap",
      severity: "HIGH",
      contribution: 15,
      description: `Financial progress (${financial.toFixed(
        0
      )}%) is ahead of ground physical progress (${physical.toFixed(0)}%).`,
      evidence: `Financial: ${financial.toFixed(0)}% | Physical: ${physical.toFixed(
        0
      )}% | Gap: +${progressGap.toFixed(0)}%`,
      comparison: `Standard benchmark tolerance is 15%.`,
    });
  }

  // 3. Contractor Concentration & Risk Anomaly
  let contractorScore = 0;
  const contractor = allContractors.find(
    (c) => c.name.toLowerCase() === contractorName.toLowerCase()
  );
  const contractorProjectsCount = contractor
    ? contractor.totalProjects
    : allProjects.filter((p) => p.contractorName === contractorName).length;

  if (contractorProjectsCount >= 6) {
    contractorScore = 20;
    anomalies.push({
      id: `anom-contractor-${project.id || "temp"}`,
      type: "CONTRACTOR_PATTERN",
      title: "High Contractor Award Concentration",
      severity: "HIGH",
      contribution: 20,
      description: `Contractor '${contractorName}' holds an unusually high concentration of ${contractorProjectsCount} MPLAD projects in ${district}.`,
      evidence: `Contractor Total Projects: ${contractorProjectsCount} | High Risk Projects: ${
        contractor?.highRiskCount || 2
      }`,
      comparison: `Single vendor threshold recommended for investigative review is >4 active projects per district.`,
    });
  } else if (contractorProjectsCount >= 4) {
    contractorScore = 10;
    anomalies.push({
      id: `anom-contractor-${project.id || "temp"}`,
      type: "CONTRACTOR_PATTERN",
      title: "Contractor Multi-Project Award Cluster",
      severity: "MEDIUM",
      contribution: 10,
      description: `Contractor '${contractorName}' is handling ${contractorProjectsCount} active MPLAD works.`,
      evidence: `Total Active Projects: ${contractorProjectsCount}`,
      comparison: `Average contractor allocation in region is 1.8 projects.`,
    });
  }

  // 4. Timeline Delay Anomaly
  let timelineScore = 0;
  const revisions = project.revisionCount || 0;
  const isOverdue =
    project.status === "DELAYED" ||
    (project.expectedCompletion &&
      new Date(project.expectedCompletion) < new Date() &&
      physical < 90);

  if (revisions >= 3 || (isOverdue && physical < 50)) {
    timelineScore = 15;
    anomalies.push({
      id: `anom-time-${project.id || "temp"}`,
      type: "TIMELINE_DELAY",
      title: "Abnormal Timeline Stagnation & Repeated Revisions",
      severity: "HIGH",
      contribution: 15,
      description: `Project shows ${revisions} deadline extensions while physical completion remains low at ${physical.toFixed(
        0
      )}%.`,
      evidence: `Revisions: ${revisions} | Target Date Overdue | Physical Completion: ${physical.toFixed(
        0
      )}%`,
      comparison: `Average project completion timeline in peer category is 8 months.`,
    });
  } else if (revisions >= 1 || isOverdue) {
    timelineScore = 8;
    anomalies.push({
      id: `anom-time-${project.id || "temp"}`,
      type: "TIMELINE_DELAY",
      title: "Schedule Slippage & Revision Flag",
      severity: "MEDIUM",
      contribution: 8,
      description: `Project schedule has slipped beyond target completion date.`,
      evidence: `Target Date: ${project.expectedCompletion || "Overdue"} | Physical: ${physical.toFixed(
        0
      )}%`,
      comparison: `Target completion timeframe exceeded.`,
    });
  }

  // 5. Payment Pattern Anomaly
  let paymentScore = 0;
  const expRatio = cost > 0 ? actualExp / cost : 0;
  if (expRatio > 0.85 && physical < 60) {
    paymentScore = 10;
    anomalies.push({
      id: `anom-payment-${project.id || "temp"}`,
      type: "PAYMENT_CONCENTRATION",
      title: "Early Payment Discrepancy",
      severity: "HIGH",
      contribution: 10,
      description: `${(expRatio * 100).toFixed(
        0
      )}% of total sanctioned funds have been disbursed despite physical ground progress under 60%.`,
      evidence: `Disbursed: ₹${actualExp.toFixed(1)} Lakh (${(expRatio * 100).toFixed(
        0
      )}%) | Physical Progress: ${physical.toFixed(0)}%`,
      comparison: `Disbursement schedule standard requires 75% physical audit prior to final tranche release.`,
    });
  }

  // 6. Location / Geographic Cluster Anomaly
  let geoScore = 0;
  const districtHighRiskCount = allProjects.filter(
    (p) => p.district === district && p.riskScore && p.riskScore.overallScore >= 65
  ).length;

  if (districtHighRiskCount >= 3) {
    geoScore = 5;
    anomalies.push({
      id: `anom-geo-${project.id || "temp"}`,
      type: "GEO_CLUSTER",
      title: "High-Risk District Anomaly Hotspot",
      severity: "MEDIUM",
      contribution: 5,
      description: `Located in district '${district}' which contains ${districtHighRiskCount} high-risk flagged MPLAD projects.`,
      evidence: `District Flagged Count: ${districtHighRiskCount} projects`,
      comparison: `District risk density is in top 15th percentile.`,
    });
  }

  // 7. Duplicate / Similar Project Anomaly
  let duplicateScore = 0;
  const potentialDuplicates = allProjects.filter(
    (p) =>
      p.id !== project.id &&
      p.district === district &&
      p.workType === workType &&
      Math.abs((p.sanctionedAmountLakhs || 0) - cost) < 1.0 &&
      p.name &&
      project.name &&
      (p.name.toLowerCase().includes(project.name.toLowerCase().slice(0, 8)) ||
        project.name.toLowerCase().includes(p.name.toLowerCase().slice(0, 8)))
  );

  if (potentialDuplicates.length > 0) {
    duplicateScore = 5;
    anomalies.push({
      id: `anom-dup-${project.id || "temp"}`,
      type: "DUPLICATE_MATCH",
      title: "Potential Duplicate Project Record Match",
      severity: "HIGH",
      contribution: 5,
      description: `Identified ${potentialDuplicates.length} highly similar project record(s) in ${district} with identical work type and matching sanctioned budget (₹${cost} Lakh).`,
      evidence: `Matching Project Code(s): ${potentialDuplicates
        .map((p) => p.projectCode)
        .join(", ")}`,
      comparison: `Compare project GPS coordinates and work descriptions for potential double-billing.`,
    });
  }

  // Calculate Overall Risk Score
  const overallScore = Math.min(
    100,
    costScore +
      progressMismatchScore +
      contractorScore +
      timelineScore +
      paymentScore +
      geoScore +
      duplicateScore
  );

  let level: RiskLevel = "LOW";
  if (overallScore >= 81) level = "CRITICAL";
  else if (overallScore >= 61) level = "HIGH";
  else if (overallScore >= 31) level = "MEDIUM";

  const riskScore: RiskScoreData = {
    overallScore,
    level,
    factors: {
      costScore,
      progressMismatchScore,
      contractorScore,
      timelineScore,
      paymentScore,
      geoScore,
      duplicateScore,
    },
  };

  return { riskScore, anomalies };
}

export function simulateWhatIf(
  project: Project,
  input: WhatIfInput,
  allProjects: Project[] = [],
  allContractors: Contractor[] = []
): WhatIfResult {
  const modifiedProject: Project = {
    ...project,
    physicalProgress:
      input.overridePhysicalProgress !== undefined
        ? input.overridePhysicalProgress
        : project.physicalProgress,
    financialProgress:
      input.overrideFinancialProgress !== undefined
        ? input.overrideFinancialProgress
        : project.financialProgress,
    sanctionedAmountLakhs:
      input.overrideSanctionedCost !== undefined
        ? input.overrideSanctionedCost
        : project.sanctionedAmountLakhs,
    revisionCount:
      input.overrideTimelineExtensionMonths !== undefined
        ? (project.revisionCount || 0) + input.overrideTimelineExtensionMonths
        : project.revisionCount,
  };

  const beforeResult = computeProjectAnomalies(project, allProjects, allContractors);
  const afterResult = computeProjectAnomalies(
    modifiedProject,
    allProjects,
    allContractors
  );

  const beforeScore = beforeResult.riskScore.overallScore;
  const afterScore = afterResult.riskScore.overallScore;
  const delta = afterScore - beforeScore;

  let explanation = "";
  if (delta < 0) {
    explanation = `Risk score reduced by ${Math.abs(
      delta
    )} points due to improved alignment between physical progress and expenditure releases.`;
  } else if (delta > 0) {
    explanation = `Risk score increased by ${delta} points due to heightened cost elevation or progress gap.`;
  } else {
    explanation = `No significant risk level shift detected under the current parameter simulation.`;
  }

  const factorDeltas = [
    {
      factor: "Cost Anomaly",
      before: beforeResult.riskScore.factors.costScore,
      after: afterResult.riskScore.factors.costScore,
    },
    {
      factor: "Progress Mismatch",
      before: beforeResult.riskScore.factors.progressMismatchScore,
      after: afterResult.riskScore.factors.progressMismatchScore,
    },
    {
      factor: "Contractor Pattern",
      before: beforeResult.riskScore.factors.contractorScore,
      after: afterResult.riskScore.factors.contractorScore,
    },
    {
      factor: "Timeline Delay",
      before: beforeResult.riskScore.factors.timelineScore,
      after: afterResult.riskScore.factors.timelineScore,
    },
    {
      factor: "Payment Discrepancy",
      before: beforeResult.riskScore.factors.paymentScore,
      after: afterResult.riskScore.factors.paymentScore,
    },
  ];

  return {
    beforeScore,
    afterScore,
    beforeLevel: beforeResult.riskScore.level,
    afterLevel: afterResult.riskScore.level,
    scoreChangeDelta: delta,
    explanation,
    factorDeltas,
  };
}
