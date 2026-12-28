import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DistrictSummary, Project } from "../types";
import { formatINR, getRiskColor } from "../utils/formatters";
import { MapPin, ShieldAlert, Layers } from "lucide-react";

interface GeoMapProps {
  projects: Project[];
  districtSummaries: DistrictSummary[];
  onSelectProject: (p: Project) => void;
}

export const GeoMap: React.FC<GeoMapProps> = ({
  projects,
  districtSummaries,
  onSelectProject,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [activeView, setActiveView] = useState<"projects" | "hotspots">("projects");

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [23.5, 80.0], // Center on India
      zoom: 5,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update map markers when activeView or projects change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (activeView === "projects") {
      // Plot Individual Projects
      projects.forEach((proj) => {
        const color = getRiskColor(proj.riskScore.level);

        const marker = L.circleMarker([proj.latitude, proj.longitude], {
          radius: proj.riskScore.overallScore >= 81 ? 9 : 6,
          fillColor: color,
          color: "#ffffff",
          weight: 2,
          fillOpacity: 0.9,
        });

        const topAnomalyText =
          proj.anomalies.length > 0
            ? proj.anomalies[0].title
            : "Normal Peer Benchmark Pattern";

        const popupHTML = `
          <div style="font-family: sans-serif; min-width: 220px;">
            <div style="font-size: 10px; font-weight: bold; color: ${color}; text-transform: uppercase;">
              ${proj.riskScore.level} RISK (${proj.riskScore.overallScore}/100)
            </div>
            <div style="font-size: 13px; font-weight: bold; color: #1e293b; margin-top: 2px;">
              ${proj.name}
            </div>
            <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
              Code: ${proj.projectCode} • ${proj.district}
            </div>
            <div style="font-size: 11px; font-weight: bold; color: #0f172a; margin-top: 6px;">
              Budget: ${formatINR(proj.sanctionedAmountLakhs)}
            </div>
            <div style="font-size: 11px; color: #334155; margin-top: 2px;">
              Progress: Physical ${proj.physicalProgress}% / Financial ${proj.financialProgress}%
            </div>
            <div style="font-size: 11px; color: #d97706; margin-top: 4px; font-weight: 500;">
              ⚠️ ${topAnomalyText}
            </div>
          </div>
        `;

        marker.bindPopup(popupHTML);
        marker.addTo(layerGroup);
      });
    } else {
      // Plot District Hotspots View
      districtSummaries.forEach((dist) => {
        const color =
          dist.criticalCount > 0 ? "#ef4444" : dist.flaggedProjectsCount > 2 ? "#f97316" : "#10b981";

        const circle = L.circle([dist.latitude, dist.longitude], {
          radius: 35000 + dist.flaggedProjectsCount * 12000,
          fillColor: color,
          color: color,
          weight: 2,
          fillOpacity: 0.45,
        });

        const popupHTML = `
          <div style="font-family: sans-serif;">
            <div style="font-size: 14px; font-weight: bold; color: #0f172a;">
              ${dist.name} District (${dist.state})
            </div>
            <div style="font-size: 11px; color: #ef4444; font-weight: bold; margin-top: 4px;">
              🔥 ${dist.flaggedProjectsCount} Flagged High-Risk Works (${dist.criticalCount} Critical)
            </div>
            <div style="font-size: 11px; color: #475569; margin-top: 2px;">
              Total Works Monitored: ${dist.totalProjects}
            </div>
            <div style="font-size: 11px; color: #475569; margin-top: 2px;">
              District Avg Risk Score: ${dist.avgRiskScore} / 100
            </div>
          </div>
        `;

        circle.bindPopup(popupHTML);
        circle.addTo(layerGroup);
      });
    }
  }, [projects, districtSummaries, activeView]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-400" />
            MPLAD Geo-Analytics & Anomaly Hotspot Map
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Geographic spatial distribution of flagged works and high-risk concentration clusters.
          </p>
        </div>

        {/* View Switcher Buttons */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveView("projects")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeView === "projects"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Individual Projects View
          </button>
          <button
            onClick={() => setActiveView("hotspots")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeView === "hotspots"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            District Hotspot Clusters
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative h-[520px] w-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
        <div ref={mapContainerRef} className="h-full w-full" />

        {/* Floating Map Legend */}
        <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/90 border border-slate-800 backdrop-blur p-3 rounded-xl shadow-xl flex items-center gap-4 text-xs text-slate-200 font-semibold">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" /> Low (0–30)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" /> Medium (31–60)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" /> High (61–80)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/50" /> Critical (81–100)
          </span>
        </div>
      </div>
    </div>
  );
};
