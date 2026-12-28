import { InvestigationStatus, RiskLevel } from "../types";

export function formatINR(lakhs: number): string {
  if (lakhs >= 100) {
    const crores = lakhs / 100;
    return `₹${crores.toFixed(2)} Cr`;
  }
  return `₹${lakhs.toFixed(2)} Lakh`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return "N/A";
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

export function getRiskBadgeClass(level: RiskLevel): string {
  switch (level) {
    case "CRITICAL":
      return "bg-red-500/20 text-red-400 border border-red-500/30";
    case "HIGH":
      return "bg-orange-500/20 text-orange-400 border border-orange-500/30";
    case "MEDIUM":
      return "bg-amber-500/20 text-amber-400 border border-amber-500/30";
    default:
      return "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
  }
}

export function getRiskColor(level: RiskLevel): string {
  switch (level) {
    case "CRITICAL":
      return "#ef4444";
    case "HIGH":
      return "#f97316";
    case "MEDIUM":
      return "#f59e0b";
    default:
      return "#10b981";
  }
}

export function getStatusBadgeClass(status: InvestigationStatus): string {
  switch (status) {
    case "CRITICAL":
    case "ESCALATED":
      return "bg-red-500/20 text-red-400 border border-red-500/30";
    case "UNDER_REVIEW":
      return "bg-blue-500/20 text-blue-400 border border-blue-500/30";
    case "VERIFIED":
      return "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30";
    case "CLEARED":
      return "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
    default:
      return "bg-gray-700/50 text-gray-300 border border-gray-600/30";
  }
}
