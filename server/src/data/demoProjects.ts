import { Contractor, DistrictSummary, Project } from "../../../shared/types";
import { computeProjectAnomaliesServer } from "../utils/anomalyEngine";

export const DEMO_CONTRACTORS: Contractor[] = [
  {
    id: "c-101",
    name: "Apex InfraTech Solutions Pvt Ltd",
    registrationId: "REG-UP-2018-8841",
    contactPerson: "Rajesh Sharma",
    phone: "+91 98765 43210",
    district: "Varanasi",
    totalProjects: 7,
    totalValueLakhs: 245.0,
    completedProjects: 2,
    delayedProjects: 3,
    anomalyCount: 5,
    highRiskCount: 3,
  },
  {
    id: "c-102",
    name: "Eastern Builders & Contractors",
    registrationId: "REG-UP-2019-3329",
    contactPerson: "Amitabh Verma",
    phone: "+91 98123 45678",
    district: "Lucknow",
    totalProjects: 5,
    totalValueLakhs: 180.0,
    completedProjects: 1,
    delayedProjects: 2,
    anomalyCount: 4,
    highRiskCount: 2,
  },
  {
    id: "c-103",
    name: "Shree Ram Constructions",
    registrationId: "REG-BR-2020-5512",
    contactPerson: "Manoj Kumar",
    phone: "+91 97890 12345",
    district: "Patna",
    totalProjects: 8,
    totalValueLakhs: 310.0,
    completedProjects: 3,
    delayedProjects: 3,
    anomalyCount: 6,
    highRiskCount: 4,
  },
  {
    id: "c-104",
    name: "Himalayan Civic Projects Ltd",
    registrationId: "REG-ML-2021-9918",
    contactPerson: "Bahun Khongwir",
    phone: "+91 94361 78901",
    district: "East Khasi Hills",
    totalProjects: 4,
    totalValueLakhs: 140.0,
    completedProjects: 2,
    delayedProjects: 1,
    anomalyCount: 2,
    highRiskCount: 1,
  },
  {
    id: "c-105",
    name: "SunRise Rural Developers",
    registrationId: "REG-RJ-2017-4481",
    contactPerson: "Vikram Rathore",
    phone: "+91 96543 21098",
    district: "Jaipur",
    totalProjects: 6,
    totalValueLakhs: 195.0,
    completedProjects: 4,
    delayedProjects: 1,
    anomalyCount: 3,
    highRiskCount: 1,
  },
];

const RAW_PROJECTS: Omit<Project, "riskScore" | "anomalies">[] = [
  {
    id: "proj-101",
    projectCode: "MPLAD-2024-UP-001",
    name: "Construction of Multi-Purpose Community Hall",
    description: "Multi-purpose community center with solar lighting and drinking water facility.",
    district: "Varanasi",
    state: "Uttar Pradesh",
    workType: "Community Infrastructure",
    sanctionedAmountLakhs: 24.5,
    estimatedCostLakhs: 24.5,
    actualExpenditureLakhs: 22.8,
    physicalProgress: 48,
    financialProgress: 93,
    startDate: "2024-01-15",
    expectedCompletion: "2024-08-30",
    status: "DELAYED",
    latitude: 25.3176,
    longitude: 82.9739,
    contractorId: "c-101",
    contractorName: "Apex InfraTech Solutions Pvt Ltd",
    revisionCount: 3,
    investigationStatus: "UNDER_REVIEW",
    assignedInvestigator: "Vikram Singh (Senior Auditor)",
    investigationNotes: "Physical ground check pending. Expenditure documentation shows 93% funds disbursed.",
    checklist: [
      { text: "Verify project expenditure documents & bank receipts", completed: true },
      { text: "Verify physical ground completion status via geo-tagged photos", completed: false },
      { text: "Check contractor allocation relationship across district", completed: true },
      { text: "Compare cost with peer group similar community halls", completed: true },
      { text: "Verify milestone disbursement records", completed: false },
    ],
    payments: [
      { id: "pay-1", projectId: "proj-101", amount: 8.0, date: "2024-02-01", milestone: "Initial Tranche", status: "RELEASED" },
      { id: "pay-2", projectId: "proj-101", amount: 9.5, date: "2024-04-15", milestone: "Stage 2 Foundation", status: "RELEASED" },
      { id: "pay-3", projectId: "proj-101", amount: 5.3, date: "2024-06-30", milestone: "Roofing Approval", status: "RELEASED" },
    ],
    progressUpdates: [
      { id: "prog-1", projectId: "proj-101", physicalProgress: 20, financialProgress: 35, date: "2024-02-15" },
      { id: "prog-2", projectId: "proj-101", physicalProgress: 35, financialProgress: 75, date: "2024-04-30" },
      { id: "prog-3", projectId: "proj-101", physicalProgress: 48, financialProgress: 93, date: "2024-07-10" },
    ],
  },
  {
    id: "proj-102",
    projectCode: "MPLAD-2024-UP-002",
    name: "Installation of High-Capacity Solar Pumps",
    description: "Installation of 15 solar deep tube wells across agricultural clusters.",
    district: "Varanasi",
    state: "Uttar Pradesh",
    workType: "Water Supply",
    sanctionedAmountLakhs: 28.0,
    estimatedCostLakhs: 28.0,
    actualExpenditureLakhs: 26.5,
    physicalProgress: 52,
    financialProgress: 94,
    startDate: "2024-02-01",
    expectedCompletion: "2024-07-15",
    status: "DELAYED",
    latitude: 25.3400,
    longitude: 82.9900,
    contractorId: "c-101",
    contractorName: "Apex InfraTech Solutions Pvt Ltd",
    revisionCount: 2,
    investigationStatus: "ESCALATED",
    assignedInvestigator: "Anjali Gupta (Inspector)",
    investigationNotes: "Flagged for duplicate solar pump billing and financial release mismatch.",
    checklist: [
      { text: "Verify equipment serial numbers and installation site audit", completed: false },
      { text: "Cross-reference vendor invoices with sanctioned estimates", completed: true },
    ],
    payments: [
      { id: "pay-4", projectId: "proj-102", amount: 14.0, date: "2024-02-20", milestone: "Procurement Advance", status: "RELEASED" },
      { id: "pay-5", projectId: "proj-102", amount: 12.5, date: "2024-05-10", milestone: "Installation Phase", status: "RELEASED" },
    ],
  },
  {
    id: "proj-103",
    projectCode: "MPLAD-2024-UP-003",
    name: "Upgradation of Primary Health Center Ward",
    description: "Renovation and ICU bed addition at District Sub-Divisional Hospital.",
    district: "Lucknow",
    state: "Uttar Pradesh",
    workType: "Healthcare",
    sanctionedAmountLakhs: 14.2,
    estimatedCostLakhs: 14.2,
    actualExpenditureLakhs: 13.8,
    physicalProgress: 95,
    financialProgress: 97,
    startDate: "2023-11-01",
    expectedCompletion: "2024-03-31",
    status: "COMPLETED",
    latitude: 26.8467,
    longitude: 80.9462,
    contractorId: "c-102",
    contractorName: "Eastern Builders & Contractors",
    revisionCount: 0,
    investigationStatus: "CLEARED",
    assignedInvestigator: "Suresh Meena",
    checklist: [
      { text: "Verify site inspection completion certificate", completed: true },
      { text: "Audit financial ledger against physical assets", completed: true },
    ],
  },
  {
    id: "proj-104",
    projectCode: "MPLAD-2024-BR-004",
    name: "Rural Concrete Road & Drainage Link",
    description: "2.5km RCC pavement and storm water drain in Block B.",
    district: "Patna",
    state: "Bihar",
    workType: "Roads & Bridges",
    sanctionedAmountLakhs: 32.5,
    estimatedCostLakhs: 32.5,
    actualExpenditureLakhs: 31.0,
    physicalProgress: 41,
    financialProgress: 95,
    startDate: "2024-01-10",
    expectedCompletion: "2024-06-30",
    status: "DELAYED",
    latitude: 25.5941,
    longitude: 85.1376,
    contractorId: "c-103",
    contractorName: "Shree Ram Constructions",
    revisionCount: 4,
    investigationStatus: "UNDER_REVIEW",
    assignedInvestigator: "Prakash Verma",
  },
  {
    id: "proj-105",
    projectCode: "MPLAD-2024-ML-005",
    name: "Construction of Rainwater Harvesting Unit",
    description: "50,000L rooftop rainwater harvesting system at Sub-District School.",
    district: "East Khasi Hills",
    state: "Meghalaya",
    workType: "Water Supply",
    sanctionedAmountLakhs: 11.0,
    estimatedCostLakhs: 11.0,
    actualExpenditureLakhs: 10.5,
    physicalProgress: 88,
    financialProgress: 90,
    startDate: "2024-02-15",
    expectedCompletion: "2024-08-15",
    status: "IN_PROGRESS",
    latitude: 25.5788,
    longitude: 91.8933,
    contractorId: "c-104",
    contractorName: "Himalayan Civic Projects Ltd",
    revisionCount: 0,
    investigationStatus: "NOT_REVIEWED",
  },
];

// Generate 145+ additional realistic simulated MPLAD project records for a total of 150+ projects
const WORK_TYPES = [
  "Community Infrastructure",
  "Education",
  "Healthcare",
  "Water Supply",
  "Roads & Bridges",
  "Sanitation",
];

const DISTRICTS_GEO = [
  { name: "Varanasi", state: "Uttar Pradesh", lat: 25.3176, lng: 82.9739 },
  { name: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462 },
  { name: "Patna", state: "Bihar", lat: 25.5941, lng: 85.1376 },
  { name: "East Khasi Hills", state: "Meghalaya", lat: 25.5788, lng: 91.8933 },
  { name: "Jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873 },
  { name: "Bengaluru Urban", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { name: "Kamrup Metropolitan", state: "Assam", lat: 26.1445, lng: 91.7362 },
  { name: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { name: "Indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577 },
  { name: "Ranchi", state: "Jharkhand", lat: 23.3441, lng: 85.3096 },
];

function generateAdditionalProjects(): Omit<Project, "riskScore" | "anomalies">[] {
  const generated: Omit<Project, "riskScore" | "anomalies">[] = [];

  for (let i = 6; i <= 150; i++) {
    const distObj = DISTRICTS_GEO[i % DISTRICTS_GEO.length];
    const workType = WORK_TYPES[i % WORK_TYPES.length];
    const contractor = DEMO_CONTRACTORS[i % DEMO_CONTRACTORS.length];
    const isAnomalous = i % 4 === 0;

    const baseCost = 8.0 + (i % 15) * 1.8;
    const cost = isAnomalous ? baseCost * 1.75 : baseCost;

    const physical = isAnomalous ? 30 + (i % 30) : 75 + (i % 25);
    const financial = isAnomalous ? physical + 35 + (i % 15) : physical + 5;
    const finClamped = Math.min(99, financial);

    const codeState = distObj.state.slice(0, 2).toUpperCase();
    const projectCode = `MPLAD-2024-${codeState}-${String(i).padStart(3, "0")}`;

    const latOffset = (Math.random() - 0.5) * 0.15;
    const lngOffset = (Math.random() - 0.5) * 0.15;

    generated.push({
      id: `proj-${100 + i}`,
      projectCode,
      name: `${workType} Development Work (Phase ${Math.floor(i / 10) + 1})`,
      description: `Construction and installation of ${workType.toLowerCase()} facilities under MPLAD scheme allotment.`,
      district: distObj.name,
      state: distObj.state,
      workType,
      sanctionedAmountLakhs: parseFloat(cost.toFixed(1)),
      estimatedCostLakhs: parseFloat(cost.toFixed(1)),
      actualExpenditureLakhs: parseFloat(((cost * finClamped) / 100).toFixed(1)),
      physicalProgress: physical,
      financialProgress: finClamped,
      startDate: `2024-01-${String((i % 28) + 1).padStart(2, "0")}`,
      expectedCompletion: `2024-09-${String((i % 28) + 1).padStart(2, "0")}`,
      status: isAnomalous ? "DELAYED" : physical >= 90 ? "COMPLETED" : "IN_PROGRESS",
      latitude: distObj.lat + latOffset,
      longitude: distObj.lng + lngOffset,
      contractorId: contractor.id,
      contractorName: contractor.name,
      revisionCount: isAnomalous ? (i % 3) + 2 : 0,
      investigationStatus: isAnomalous ? (i % 2 === 0 ? "UNDER_REVIEW" : "NOT_REVIEWED") : "NOT_REVIEWED",
    });
  }

  return generated;
}

export function getAllInitialProjects(): Project[] {
  const rawList = [...RAW_PROJECTS, ...generateAdditionalProjects()];

  // Run initial pass of AI Anomaly Engine across all records
  return rawList.map((raw) => {
    const { riskScore, anomalies } = computeProjectAnomaliesServer(
      raw,
      rawList,
      DEMO_CONTRACTORS
    );
    return {
      ...raw,
      riskScore,
      anomalies,
    } as Project;
  });
}

export const INITIAL_PROJECTS = getAllInitialProjects();

export const DISTRICT_SUMMARIES: DistrictSummary[] = DISTRICTS_GEO.map((dist) => {
  const distProjects = INITIAL_PROJECTS.filter((p) => p.district === dist.name);
  const totalSanctioned = distProjects.reduce((acc, p) => acc + p.sanctionedAmountLakhs, 0);
  const totalExp = distProjects.reduce((acc, p) => acc + p.actualExpenditureLakhs, 0);
  const flagged = distProjects.filter((p) => p.riskScore.overallScore >= 61);
  const critical = distProjects.filter((p) => p.riskScore.overallScore >= 81);
  const avgRisk =
    distProjects.length > 0
      ? distProjects.reduce((acc, p) => acc + p.riskScore.overallScore, 0) /
        distProjects.length
      : 20;

  return {
    name: dist.name,
    state: dist.state,
    totalProjects: distProjects.length,
    totalSanctionedLakhs: parseFloat(totalSanctioned.toFixed(1)),
    totalExpenditureLakhs: parseFloat(totalExp.toFixed(1)),
    flaggedProjectsCount: flagged.length,
    highRiskCount: flagged.length,
    criticalCount: critical.length,
    avgRiskScore: parseFloat(avgRisk.toFixed(1)),
    latitude: dist.lat,
    longitude: dist.lng,
  };
});
