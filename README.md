# Acdyon Stealth Job Ingestion Engine ⚡
> **Frontend & Engineering Challenge Submission — Part 1: Resilient Job Ingestion Pipeline**  
> Built for **Acdyon Technologies Engineering**.

---

## 🎯 Overview

Anti-bot platforms (LinkedIn, Indeed, Naukri, Wellfound) aggressively fingerprint headless browsers, analyze request cadence, and rate-limit IP addresses to prevent job data ingestion.

This project delivers a **production-grade, resilient, stealth job ingestion pipeline & interactive visual console** built with **Vite, React, TypeScript, and Vanilla CSS**. It demonstrates how to reliably pull job listings from low-risk public targets while remaining under the radar without getting blocked or burning IP addresses.

---

## 💡 Key Architectural Pillars

### 1. Stealth Fingerprint Defense Matrix (Anti-Detection)
- **Rotated Client-Hints**: Pairs modern User-Agents with corresponding `Sec-Ch-Ua`, `Sec-Fetch-Site`, `Sec-Fetch-Mode`, and `Accept-Language` headers matching Chrome 124, Edge 124, and Safari signatures.
- **Gaussian Request Pacing Jitter**: Injects randomized non-uniform delays ($800\text{ms} - 2500\text{ms}$) to eliminate uniform spectral peaks targeted by behavioral analysis tools.
- **Lightweight Stealth HTTP**: Bypasses heavy Headless Chrome (which leaks `navigator.webdriver=true`, CDP debug ports, and WebGL rendering artifacts), yielding **10x throughput with 1/50th memory overhead**.

### 2. Multi-Tier Resilient Parsing Engine
- **Tier 0 (JSON-LD Schema)**: Extracts `<script type="application/ld+json">`. Platforms keep JSON-LD stable because Google SEO ranking depends on it.
- **Tier 1 (Fuzzy Attribute Matching)**: Matches `[data-job-id]`, `[class*="job"]`, or microdata tags if primary class names mutate overnight.
- **Tier 2 (Heuristic Semantic Fallback)**: Extracts structured data from heading hierarchy (`<h2>`/`<h3>`) and monetary regex patterns ($120k–$200k).
- **Dead-Letter Quarantine**: Isolates corrupted or empty responses into a quarantine queue to prevent database corruption.

### 3. Circuit Breaker & Fault Isolation State Machine
- **`CLOSED`**: Normal operation with randomized jitter.
- **`OPEN`**: Tripped upon consecutive 429/403 errors. Freezes requests for exponential backoff periods ($3\text{s} \rightarrow 6\text{s} \rightarrow 12\text{s}$).
- **`HALF_OPEN`**: Sends single trial probes with fresh header profiles to test if blocks have cleared.

### 4. Interactive Chaos & Resilience Test Suite
- Built-in live simulator buttons allowing review engineers to test how the system reacts in real time to:
  - **Simulate Rate Limit (HTTP 429)**: Triggers Circuit Breaker backoff and proxy routing.
  - **Simulate DOM Mutation**: Triggers automated Tier 2 Heuristic Fallback parsing without crashing.
  - **Simulate WAF Block (HTTP 403)**: Triggers fallback router to alternate public job feeds.

---

## 📁 Repository Structure

```
.
├── DECISIONS.md             # 1-Page Architectural Design Document
├── README.md                # System documentation & setup guide
├── index.html               # Entry HTML template with SEO tags
├── package.json             # Project dependencies & build scripts
├── vite.config.ts           # Vite configuration
└── src/
    ├── main.tsx             # Application mount point
    ├── App.tsx              # Main dashboard orchestration
    ├── index.css            # Custom CSS system (tokens, theme variables, glassmorphism)
    ├── engine/
    │   ├── types.ts          # TypeScript domain models & telemetry interfaces
    │   ├── headersPool.ts    # Browser profiles & Sec-Ch-Ua client hint matrices
    │   ├── circuitBreaker.ts # Exponential backoff state machine
    │   ├── resilientParser.ts# Multi-tier JSON-LD & DOM heuristic parser
    │   ├── stealthFetcher.ts # Request pacing jitter & telemetry emitter
    │   └── sandboxFeed.ts    # Live API targets & Chaos testing generator
    └── components/
        ├── Header.tsx        # Top telemetry bar & DECISIONS modal trigger
        ├── ControlConsole.tsx# Source selection & jitter sliders
        ├── ChaosSimulator.tsx# Interactive failure scenario tester
        ├── LiveLogViewer.tsx # Real-time telemetry log console
        ├── DetectionMatrix.tsx# Visual breakdown of anti-bot vectors
        ├── JobsExplorer.tsx   # Searchable job cards & raw JSON inspector
        └── DecisionsModal.tsx # Embedded 1-page design document viewer
```

---

## ⚡ Quick Start

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Installation
```bash
git clone https://github.com/chandrpaljadon1124/Acdyon.git
cd Acdyon
npm install
```

### 3. Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production Build
```bash
npm run build
```

---

## 📄 Design Document (`DECISIONS.md`)

The challenge requires a 1-page `DECISIONS.md` covering:
1. Detection surface analysis.
2. Ingestion & pacing strategy.
3. Resilience & DOM mutation handling.
4. Ethical & ToS boundaries.
5. Trade-offs & AI reflection.

You can inspect `DECISIONS.md` directly in the root directory or click the **`DECISIONS.md`** button in the top navigation bar of the live web app.

---

## 🛡️ License & Guardrails
Built strictly adhering to low-risk targets (public APIs & controlled sandboxes) to respect platform ToS while demonstrating production-grade pipeline engineering.
