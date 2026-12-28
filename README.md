# 🛡️ MPLAD-SHIELD AI (SIH26102)

> **AI-Powered Command Center for Detecting Anomalies, Fraud, & Inefficiencies in MPLAD Scheme Implementation**

[![SIH 2026](https://img.shields.io/badge/SIH-2026-orange.svg)](https://sih.gov.in)
[![Problem Statement ID](https://img.shields.io/badge/Problem%20ID-SIH26102-blue.svg)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb)](https://reactjs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📌 Executive Summary

**MPLAD-SHIELD AI** is an enterprise-grade investigation command center designed for Ministry officials, District Collectors, and Field Auditors to monitor, detect, and investigate irregularities in **Members of Parliament Local Area Development (MPLAD)** scheme projects.

By ingesting project budgets, timeline milestones, contractor allocations, geographic coordinates, and disbursement records, **MPLAD-SHIELD AI** runs an automated, multi-dimensional risk scoring engine ($0 - 100$) that identifies suspicious patterns, pinpoints financial vs. physical progress gaps, detects contractor cartelization, and generates actionable field audit reports.

---

## 🚀 Key Features & Capabilities

### 1. 🧠 Transparent Multi-Factor Risk Engine ($0 - 100$)
Evaluates projects across 7 risk dimensions without opaque black-box decisions:
- **Cost Anomaly (0–25 pts)**: Identifies sanctioned costs exceeding peer group baseline averages by >30% to >60%.
- **Progress Mismatch (0–25 pts)**: Flags projects where financial disbursement leads physical ground progress by >15% to >35%.
- **Contractor Concentration (0–20 pts)**: Detects monopolistic vendor allocation (>4 to 6+ projects per contractor in a single district).
- **Timeline Stagnation (0–15 pts)**: Tracks repeated deadline extensions and stalled completion.
- **Payment Concentration (0–10 pts)**: Flags premature full disbursement before physical ground audit verification.
- **Geographic Hotspots**: Aggregates high-risk project density by district/constituency.
- **Duplicate Detection**: Uncovers potential double-funding of identical works.

### 2. 🔍 Explainable AI ("Why Was This Flagged?")
- Breaks down exactly which risk factors contributed to the overall score (e.g., `+25 Cost Anomaly`, `+25 Progress Gap`).
- Displays empirical ground evidence alongside benchmark peer group comparisons.
- Provides specific checklist items for field inspectors.

### 3. 🕸️ Contractor Relationship Graph & Cartelization Detector
- Interactive SVG network graph mapping **Contractors $\rightarrow$ Projects $\rightarrow$ Execution Agencies $\rightarrow$ Districts**.
- Color-coded node sizes and link weight analysis to instantly spot proxy vendors, single-source bidding, and vendor clusters.

### 4. 🗺️ Interactive Geo-Analytics Heatmap
- Custom Leaflet OpenStreetMap integration with risk-coded markers (**Low, Medium, High, Critical**).
- District cluster heat overlays for identifying regional corruption or inefficiency hotspots.

### 5. 🎛️ Dynamic What-If Risk Simulator
- Real-time risk scoring recalculation engine.
- Interactive slider controls for physical progress %, sanctioned costs, expenditure release, and extension counts to test hypothetical scenario outcomes.

### 6. 💬 AI Investigation Copilot
- Natural language query interface allowing inspectors to ask questions like:
  - *"Show me top critical projects in Varanasi"*
  - *"Which contractors hold more than 5 projects?"*
  - *"Which projects have >30% progress mismatch?"*

### 7. 📑 Priority Audit Queue & PDF Report Generator
- Auto-prioritizes high-risk projects to optimize field audit allocation.
- One-click downloadable Executive Summary & Field Inspection Audit briefs.

---

## 🏗️ System Architecture

```
                                 ┌─────────────────────────────────┐
                                 │   MPLAD Raw Data Payloads       │
                                 │  (CSV / e-SAKSHI DB / API)      │
                                 └────────────────┬────────────────┘
                                                  │
                                                  ▼
                                 ┌─────────────────────────────────┐
                                 │     Data Ingestion & Parser     │
                                 └────────────────┬────────────────┘
                                                  │
                                                  ▼
                                 ┌─────────────────────────────────┐
                                 │    MPLAD-SHIELD Risk Engine     │
                                 │  - Cost Peer Group Benchmarking │
                                 │  - Financial vs Physical Gap    │
                                 │  - Contractor Concentration     │
                                 │  - Timeline Stagnation Score    │
                                 └────────────────┬────────────────┘
                                                  │
                                                  ▼
┌─────────────────────────────────────────────────┴─────────────────────────────────────────────────┐
│                                MPLAD-SHIELD AI Web Dashboard                                      │
├───────────────────────┬────────────────────────┬─────────────────────────┬────────────────────────┤
│ 📊 Risk Analytics     │ 🕸️ Contractor Graph    │ 🗺️ Geo Map              │ 🎛️ What-If Simulator   │
│ 🔍 Explainable AI     │ 💬 AI Copilot          │ 📑 Executive PDF Report │ ⚡ Priority Queue      │
└───────────────────────┴────────────────────────┴─────────────────────────┴────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 18 (TypeScript) + Vite |
| **Styling & Theme** | Tailwind CSS + Lucide Icons (Dark / Light Mode Support) |
| **Mapping & GIS** | Leaflet.js / OpenStreetMap |
| **Graph Visualizer** | Interactive Custom Canvas / SVG Network Graph Engine |
| **Backend Runtime** | Node.js + Express (TypeScript) |
| **Data Engine** | Custom Multi-Factor Anomaly Algorithm & Peer Benchmarker |
| **State Management** | React Context + Asynchronous REST API Service Layer |

---

## 💻 Quick Start & Installation

### Prerequisites
- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/mplad-shield-ai.git
cd mplad-shield-ai
```

### 2. Start the Backend Express Server
```bash
cd server
npm install
npm run dev
```
> Server runs on `http://localhost:5000`

### 3. Start the Frontend Client Dashboard
Open a new terminal window:
```bash
cd client
npm install
npm run dev
```
> Client web application runs on `http://localhost:5173`

---

## 📁 Repository Structure

```
mplad-shield-ai/
├── client/                     # React Frontend Application
│   ├── src/
│   │   ├── components/         # Dashboard, ContractorGraph, GeoMap, Copilot, WhatIf, etc.
│   │   ├── services/           # REST API Integration Layer
│   │   ├── types/              # Frontend TypeScript Interfaces
│   │   ├── App.tsx             # Root Application Component & Router
│   │   └── main.tsx            # Application Entry Point
│   └── package.json
├── server/                     # Express Backend Server
│   ├── src/
│   │   ├── routes/             # API Endpoints (projects, contractors, anomalies)
│   │   ├── utils/              # Anomaly Detection & Scoring Engine
│   │   └── index.ts            # Server Entry Point
│   └── package.json
├── shared/                     # Shared TypeScript Schemas & Types
└── README.md
```

---

## 📊 Risk Scoring Algorithm Breakdown

The overall risk score $R \in [0, 100]$ for a given project $P$ is calculated as:

$$R = \min\left(100, S_{\text{cost}} + S_{\text{mismatch}} + S_{\text{contractor}} + S_{\text{timeline}} + S_{\text{payment}}\right)$$

Where:
- **$S_{\text{cost}}$**: Cost Anomaly Score
  - $+25$ if $\frac{\text{Sanctioned Cost}}{\text{Peer Group Avg}} \ge 1.6$
  - $+15$ if $\frac{\text{Sanctioned Cost}}{\text{Peer Group Avg}} \ge 1.3$
- **$S_{\text{mismatch}}$**: Progress Gap Score
  - $+25$ if $(\text{Financial \%} - \text{Physical \%}) \ge 35\%$
  - $+15$ if $(\text{Financial \%} - \text{Physical \%}) \ge 20\%$
- **$S_{\text{contractor}}$**: Vendor Concentration Score
  - $+20$ if Contractor active projects $\ge 6$
- **$S_{\text{timeline}}$**: Stagnation Score
  - $+15$ if Revisions $\ge 3$ or (Status == Delayed AND Physical $< 50\%$)
- **$S_{\text{payment}}$**: Early Payment Discrepancy Score
  - $+10$ if Expenditure Ratio $> 85\%$ AND Physical Progress $< 60\%$

---

## 🏆 Smart India Hackathon (SIH 2026) Value Proposition

| Traditional MPLAD Monitoring | MPLAD-SHIELD AI |
| :--- | :--- |
| Manual, paper-based audit verification | Automated 24/7 AI Risk Monitoring |
| Disconnected financial & physical progress logs | Real-time Gap Analysis & Anomaly Alerts |
| Unchecked vendor dominance & proxy contractors | Graph-based Contractor Cartel Detection |
| Blind field inspection sampling | Prioritized High-Risk Inspector Audit Queue |
| Opaque static reporting | Dynamic What-If Risk Simulator & Copilot |

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
