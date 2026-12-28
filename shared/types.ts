export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type InvestigationStatus =
  | "NOT_REVIEWED"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "ESCALATED"
  | "CLEARED";

export type AnomalyType =
  | "COST_ANOMALY"
  | "PROGRESS_MISMATCH"
  | "CONTRACTOR_PATTERN"
  | "TIMELINE_DELAY"
  | "PAYMENT_CONCENTRATION"
  | "GEO_CLUSTER"
  | "DUPLICATE_MATCH";

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface AnomalySignal {
  id: string;
  type: AnomalyType;
  title: string;
  severity: RiskLevel;
  contribution: number; // Score contribution (0-30)
  description: string;
  evidence: string;
  comparison: string;
}

export interface RiskScoreData {
  overallScore: number; // 0 - 100
  level: RiskLevel;
  factors: {
    costScore: number;
    progressMismatchScore: number;
    contractorScore: number;
    timelineScore: number;
    paymentScore: number;
    geoScore: number;
    duplicateScore: number;
  };
}

export interface PaymentRecord {
  id: string;
  projectId: string;
  amount: number; // Lakhs or Rupees
  date: string;
  milestone: string;
  status: "RELEASED" | "PENDING" | "HELD";
}

export interface ProgressUpdateRecord {
  id: string;
  projectId: string;
  physicalProgress: number;
  financialProgress: number;
  date: string;
  remarks?: string;
}

export interface Contractor {
  id: string;
  name: string;
  registrationId: string;
  contactPerson: string;
  phone: string;
  district: string;
  totalProjects: number;
  totalValueLakhs: number;
  completedProjects: number;
  delayedProjects: number;
  anomalyCount: number;
  highRiskCount: number;
}

export interface Project {
  id: string;
  projectCode: string;
  name: string;
  description: string;
  district: string;
  state: string;
  workType: string; // Education, Healthcare, Water Supply, Roads & Bridges, Sanitation, Community Infrastructure
  sanctionedAmountLakhs: number;
  estimatedCostLakhs: number;
  actualExpenditureLakhs: number;
  physicalProgress: number; // 0 - 100
  financialProgress: number; // 0 - 100
  startDate: string;
  expectedCompletion: string;
  actualCompletion?: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "DELAYED" | "HALTED";
  latitude: number;
  longitude: number;
  contractorId: string;
  contractorName: string;
  revisionCount: number;
  riskScore: RiskScoreData;
  anomalies: AnomalySignal[];
  investigationStatus: InvestigationStatus;
  investigationNotes?: string;
  assignedInvestigator?: string;
  checklist?: { text: string; completed: boolean }[];
  payments?: PaymentRecord[];
  progressUpdates?: ProgressUpdateRecord[];
}

export interface DistrictSummary {
  name: string;
  state: string;
  totalProjects: number;
  totalSanctionedLakhs: number;
  totalExpenditureLakhs: number;
  flaggedProjectsCount: number;
  highRiskCount: number;
  criticalCount: number;
  avgRiskScore: number;
  latitude: number;
  longitude: number;
}

export interface WhatIfInput {
  projectId: string;
  overridePhysicalProgress?: number;
  overrideFinancialProgress?: number;
  overrideSanctionedCost?: number;
  overrideTimelineExtensionMonths?: number;
  overrideContractorProjectsCount?: number;
}

export interface WhatIfResult {
  beforeScore: number;
  afterScore: number;
  beforeLevel: RiskLevel;
  afterLevel: RiskLevel;
  scoreChangeDelta: number;
  explanation: string;
  factorDeltas: {
    factor: string;
    before: number;
    after: number;
  }[];
}

export interface CopilotMessage {
  id: string;
  sender: "user" | "copilot";
  text: string;
  timestamp: string;
  relatedProjects?: Project[];
  relatedContractors?: Contractor[];
  quickActions?: { label: string; action: string }[];
}
