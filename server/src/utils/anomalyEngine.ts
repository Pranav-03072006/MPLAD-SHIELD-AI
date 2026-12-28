import { AnomalySignal, Contractor, Project, RiskLevel, RiskScoreData } from "../../../shared/types";

export function computeProjectAnomaliesServer(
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

  // 1. Cost Anomaly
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
      )} Lakh is ${(costRatio * 100 - 100).toFixed(0)}% higher than peer group average (₹${avgPeerCost.toFixed(
        1
      )} Lakh).`,
      evidence: `Current: ₹${cost.toFixed(1)} Lakh | Peer Group Avg: ₹${avgPeerCost.toFixed(
        1
      )} Lakh`,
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

  // 2. Progress Mismatch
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
      )}%) substantially exceed verified physical completion (${physical.toFixed(0)}%).`,
      evidence: `Financial: ${financial.toFixed(0)}% | Physical: ${physical.toFixed(
        0
      )}% | Gap: +${progressGap.toFixed(0)}%`,
      comparison: `Benchmark tolerance is 15%.`,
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
      )}%`,
      comparison: `Standard benchmark tolerance is 15%.`,
    });
  }

  // 3. Contractor Pattern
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
      description: `Contractor '${contractorName}' holds high concentration of ${contractorProjectsCount} MPLAD projects in ${district}.`,
      evidence: `Contractor Total Projects: ${contractorProjectsCount}`,
      comparison: `Single vendor threshold recommended for review is >4 active projects.`,
    });
  }

  // 4. Timeline
  let timelineScore = 0;
  const revisions = project.revisionCount || 0;
  if (revisions >= 3 || (project.status === "DELAYED" && physical < 50)) {
    timelineScore = 15;
    anomalies.push({
      id: `anom-time-${project.id || "temp"}`,
      type: "TIMELINE_DELAY",
      title: "Abnormal Timeline Stagnation & Repeated Revisions",
      severity: "HIGH",
      contribution: 15,
      description: `Project shows ${revisions} extensions while completion remains at ${physical.toFixed(
        0
      )}%.`,
      evidence: `Revisions: ${revisions} | Physical: ${physical.toFixed(0)}%`,
      comparison: `Average completion timeline in peer category is 8 months.`,
    });
  }

  // 5. Payment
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
      )}% of total funds disbursed despite physical progress under 60%.`,
      evidence: `Disbursed: ${(expRatio * 100).toFixed(
        0
      )}% | Physical: ${physical.toFixed(0)}%`,
      comparison: `Standard requires 75% physical audit prior to final tranche release.`,
    });
  }

  const overallScore = Math.min(
    100,
    costScore + progressMismatchScore + contractorScore + timelineScore + paymentScore
  );

  let level: RiskLevel = "LOW";
  if (overallScore >= 81) level = "CRITICAL";
  else if (overallScore >= 61) level = "HIGH";
  else if (overallScore >= 31) level = "MEDIUM";

  return {
    riskScore: {
      overallScore,
      level,
      factors: {
        costScore,
        progressMismatchScore,
        contractorScore,
        timelineScore,
        paymentScore,
        geoScore: 0,
        duplicateScore: 0,
      },
    },
    anomalies,
  };
}
