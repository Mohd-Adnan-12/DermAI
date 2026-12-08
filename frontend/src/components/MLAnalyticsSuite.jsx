import React, { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownUp,
  ArrowRight,
  Award,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Layers,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";

const BENCHMARK_ARCHITECTURES = [
  {
    id: "effnet",
    name: "EfficientNet-B0",
    status: "Selected Production Model",
    selected: true,
    testAccuracy: 76.74,
    macroPrecision: 73.51,
    macroRecall: 70.47,
    macroF1: 71.86,
    trainTimeSec: 918.8,
    latencyMs: 34.09,
    params: "~5.3M",
    featureDim: 1280,
    fusedDim: 320,
    color: "#22D3EE",
    badges: ["Best Recall", "Best F1", "Fastest Inference"],
    description:
      "Compound scaling with inverted residual MBConv blocks and Squeeze-and-Excitation. Combined with clinical metadata for multimodal learning.",
    details: {
      backbone: "EfficientNet-B0 (Compound Scaled MBConv1–MBConv6)",
      imageExtraction: "Global Average Pooling → 1,280-dim visual embedding",
      metadataBranch: "64 clinical features → Dense + BatchNorm + ReLU",
      fusion: "Late feature concatenation (1,280 + 64) → 320-dim fused layer",
      head: "Dropout + Linear(320 → 6) + Softmax",
      classes: "6 Classes (ACK, BCC, MEL, NEV, SEK, SCC)",
    },
  },
  {
    id: "resnet50",
    name: "ResNet50",
    status: "Highest Overall Accuracy",
    selected: false,
    testAccuracy: 77.83,
    macroPrecision: 74.7,
    macroRecall: 64.13,
    macroF1: 67.47,
    trainTimeSec: 936.8,
    latencyMs: 36.19,
    params: "~25.6M",
    featureDim: 2048,
    fusedDim: 320,
    color: "#6366F1",
    badges: ["Best Accuracy"],
    description:
      "Deep residual network with bottleneck residual blocks and skip connections.",
    details: {
      backbone: "ResNet50 (50-layer Bottleneck Residual Network)",
      imageExtraction: "AdaptiveAvgPool2d → 2,048-dim visual embedding",
      metadataBranch: "64 clinical features → Dense + BatchNorm + ReLU",
      fusion: "Concatenation (2,048 + 64) → 320-dim projection",
      head: "Dropout + Linear(320 → 6) + Softmax",
      classes: "6 Classes (ACK, BCC, MEL, NEV, SEK, SCC)",
    },
  },
  {
    id: "mobilenet",
    name: "MobileNetV2",
    status: "Lightweight Architecture",
    selected: false,
    testAccuracy: 72.39,
    macroPrecision: 68.41,
    macroRecall: 67.23,
    macroF1: 67.46,
    trainTimeSec: 953.2,
    latencyMs: 36.26,
    params: "~3.4M",
    featureDim: 1280,
    fusedDim: 320,
    color: "#F59E0B",
    badges: [],
    description:
      "Inverted residual blocks, linear bottlenecks, and depthwise separable convolutions.",
    details: {
      backbone: "MobileNetV2 (Depthwise Separable Inverted Residuals)",
      imageExtraction: "Global Pool → 1,280-dim visual embedding",
      metadataBranch: "64 clinical features → Dense + BatchNorm + ReLU",
      fusion: "Concatenation (1,280 + 64) → 320-dim fused layer",
      head: "Dropout + Linear(320 → 6) + Softmax",
      classes: "6 Classes (ACK, BCC, MEL, NEV, SEK, SCC)",
    },
  },
  {
    id: "convnext",
    name: "ConvNeXt-Tiny",
    status: "Modern CNN Architecture",
    selected: false,
    testAccuracy: 75.65,
    macroPrecision: 70.56,
    macroRecall: 66.22,
    macroF1: 67.63,
    trainTimeSec: 941.3,
    latencyMs: 36.14,
    params: "~28.6M",
    featureDim: 768,
    fusedDim: 320,
    color: "#10B981",
    badges: [],
    description:
      "Modernized convolutional architecture using large-kernel depthwise convolutions, inverted bottlenecks, and GELU activations.",
    details: {
      backbone: "ConvNeXt-Tiny (7×7 Depthwise Conv + LayerNorm + GELU)",
      imageExtraction: "Stage-4 Pool → 768-dim visual embedding",
      metadataBranch: "64 clinical features → Dense + BatchNorm + ReLU",
      fusion: "Concatenation (768 + 64) → 320-dim fused layer",
      head: "Dropout + Linear(320 → 6) + Softmax",
      classes: "6 Classes (ACK, BCC, MEL, NEV, SEK, SCC)",
    },
  },
];

const PAD_DATASET_CLASSES = [
  { code: "BCC", name: "Basal Cell Carcinoma", count: 845, pct: 36.77, color: "#22D3EE" },
  { code: "ACK", name: "Actinic Keratosis", count: 730, pct: 31.77, color: "#6366F1" },
  { code: "NEV", name: "Melanocytic Nevus", count: 244, pct: 10.62, color: "#10B981" },
  { code: "SEK", name: "Seborrheic Keratosis", count: 235, pct: 10.23, color: "#38BDF8" },
  { code: "SCC", name: "Squamous Cell Carcinoma", count: 192, pct: 8.35, color: "#F59E0B" },
  { code: "MEL", name: "Melanoma", count: 52, pct: 2.26, color: "#EF4444" },
];

const PARTITIONS = [
  {
    name: "Training Partition",
    count: 1397,
    pct: 60.8,
    color: "#22D3EE",
    purpose: "Supervised multimodal weight optimization across 12 identical epochs with patient-level grouping.",
  },
  {
    name: "Validation Partition",
    count: 441,
    pct: 19.2,
    color: "#6366F1",
    purpose: "Hyperparameter tuning and unbiased early-stopping checkpoint selection.",
  },
  {
    name: "Held-Out Test Partition",
    count: 460,
    pct: 20.0,
    color: "#10B981",
    purpose: "Final locked generalization evaluation on 460 completely unseen patients.",
  },
];

const SECTION_NAV = [
  { id: "overview", label: "Clinical Overview", icon: Sparkles },
  { id: "benchmark", label: "1.0 Benchmark & Matrix", icon: Target },
  { id: "visualizer", label: "2.0 Performance Visualizer", icon: BarChart3 },
  { id: "dataset", label: "3.0 Dataset Analytics", icon: PieChart },
  { id: "deepdive", label: "4.0 Architecture Deep-Dives", icon: Layers },
  { id: "reports", label: "Reports & Documentation", icon: FileText },
];

export default function MLAnalyticsSuite() {
  const [darkTheme, setDarkTheme] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [selectedArchId, setSelectedArchId] = useState("all");
  const [sortField, setSortField] = useState("macroF1");
  const [sortAsc, setSortAsc] = useState(false);
  const [expandedArchs, setExpandedArchs] = useState({ effnet: true });
  const [hoveredDisease, setHoveredDisease] = useState(null);

  const sortedArchitectures = useMemo(() => {
    const list = [...BENCHMARK_ARCHITECTURES];
    list.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      return sortAsc ? valA - valB : valB - valA;
    });
    return list;
  }, [sortField, sortAsc]);

  const visibleArchitectures = useMemo(() => {
    if (selectedArchId === "all") return BENCHMARK_ARCHITECTURES;
    return BENCHMARK_ARCHITECTURES.filter((a) => a.id === selectedArchId);
  }, [selectedArchId]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === "latencyMs" || field === "trainTimeSec");
    }
  };

  const scrollToSection = (id) => {
    setActiveSection(id);
    const el = document.getElementById(`ml-sec-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleArchExpand = (id) => {
    setExpandedArchs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Working Exports
  const downloadBenchmarkCSV = () => {
    const headers = [
      "Architecture",
      "Status",
      "Test_Accuracy_Pct",
      "Macro_Precision_Pct",
      "Macro_Recall_Pct",
      "Macro_F1_Pct",
      "Training_Time_Sec",
      "Inference_Latency_Ms",
      "Parameters",
      "Feature_Dim",
      "Fused_Head_Dim",
    ];
    const rows = BENCHMARK_ARCHITECTURES.map((a) => [
      a.name,
      `"${a.status}"`,
      a.testAccuracy,
      a.macroPrecision,
      a.macroRecall,
      a.macroF1,
      a.trainTimeSec,
      a.latencyMs,
      a.params,
      a.featureDim,
      a.fusedDim,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "DermAI_Architecture_Comparison_Report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadDatasetCSV = () => {
    const headers = ["Class_Code", "Disease_Name", "Image_Count", "Dataset_Percentage"];
    const rows = PAD_DATASET_CLASSES.map((c) => [c.code, `"${c.name}"`, c.count, `${c.pct}%`]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "DermAI_PAD_UFES_20_Dataset_Distribution.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadCompleteDossierJSON = () => {
    const dossier = {
      title: "DermAI Clinical Machine Learning Analytics — Benchmark Dossier",
      dataset: {
        name: "PAD-UFES-20",
        total_images: 2298,
        unique_patients: 1373,
        diagnostic_classes: 6,
        matched_records: 2298,
        missing_matches: 0,
        duplicate_records: 0,
        partitions: PARTITIONS,
        class_distribution: PAD_DATASET_CLASSES,
      },
      selected_model: "EfficientNet-B0",
      executive_kpis: {
        training_accuracy: "98.07%",
        validation_accuracy: "77.55%",
        test_accuracy: "76.74%",
        macro_precision: "73.51%",
        macro_recall: "70.47%",
        macro_f1: "71.86%",
        inference_latency_ms: 34.09,
      },
      architectures: BENCHMARK_ARCHITECTURES,
    };
    const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "DermAI_Complete_Benchmark_Dossier.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPrintablePDF = () => {
    const win = window.open("", "_blank", "width=960,height=780");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>DermAI Model Evaluation Summary</title>
          <style>
            body { font-family: Inter, -apple-system, sans-serif; padding: 36px; color: #0f172a; line-height: 1.5; }
            h1 { color: #0f172a; border-bottom: 2px solid #0d9488; padding-bottom: 8px; }
            table { width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 13px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
            th { background: #0f172a; color: #fff; }
            .highlight { background: #ecfeff; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>DermAI — Clinical Machine Learning Analytics Summary</h1>
          <p><strong>Dataset:</strong> PAD-UFES-20 (2,298 Clinical Images · 1,373 Unique Patients · 6 Classes · Patient-Wise Split)</p>
          <p><strong>Selected Model:</strong> EfficientNet-B0 (98.07% Train Acc · 77.55% Val Acc · 76.74% Test Acc · 71.86% Macro F1 · 70.47% Macro Recall · 34.09 ms Latency)</p>
          <table>
            <thead>
              <tr><th>Architecture</th><th>Test Acc</th><th>Precision</th><th>Recall</th><th>Macro F1</th><th>Train Time</th><th>Latency</th></tr>
            </thead>
            <tbody>
              ${BENCHMARK_ARCHITECTURES.map(
                (a) => `<tr class="${a.selected ? "highlight" : ""}">
                  <td>${a.name}${a.selected ? " (Selected)" : ""}</td>
                  <td>${a.testAccuracy}%</td><td>${a.macroPrecision}%</td><td>${a.macroRecall}%</td>
                  <td>${a.macroF1}%</td><td>${a.trainTimeSec}s</td><td>${a.latencyMs}ms</td>
                </tr>`
              ).join("")}
            </tbody>
          </table>
          <p style="font-size:12px;color:#475569;">Note: Model selection is based on balanced evaluation metrics (macro recall, macro F1, and inference latency), not accuracy alone.</p>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const downloadChartsSVG = () => {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="320" style="background:#0B1120;font-family:sans-serif">
      <text x="28" y="38" fill="#F8FAFC" font-size="18" font-weight="bold">DermAI Multimodal Architecture Benchmark (PAD-UFES-20)</text>
      <text x="28" y="60" fill="#94A3B8" font-size="12">Test Accuracy (%) vs Macro F1-Score (%) — 460 Held-Out Patients</text>
      ${BENCHMARK_ARCHITECTURES.map((a, i) => {
        const y = 95 + i * 52;
        return `<text x="28" y="${y + 14}" fill="#F8FAFC" font-size="13" font-weight="bold">${a.name}</text>
          <rect x="170" y="${y}" width="${a.testAccuracy * 4.5}" height="14" rx="4" fill="${a.color}" />
          <text x="${178 + a.testAccuracy * 4.5}" y="${y + 11}" fill="#F8FAFC" font-size="11">${a.testAccuracy}% Acc</text>
          <rect x="170" y="${y + 18}" width="${a.macroF1 * 4.5}" height="10" rx="4" fill="#6366F1" />
          <text x="${178 + a.macroF1 * 4.5}" y="${y + 27}" fill="#94A3B8" font-size="10">${a.macroF1}% F1</text>`;
      }).join("")}
    </svg>`;
    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "DermAI_Performance_Charts.svg";
    link.click();
    URL.revokeObjectURL(url);
  };

  // Radar Chart math for 5 axes: Accuracy, Precision, Recall, F1, Inference Efficiency
  const radarAxes = [
    { label: "Accuracy", key: "testAccuracy", max: 85 },
    { label: "Precision", key: "macroPrecision", max: 85 },
    { label: "Recall", key: "macroRecall", max: 85 },
    { label: "Macro F1", key: "macroF1", max: 85 },
    { label: "Efficiency", key: "efficiency", max: 100 },
  ];

  const getRadarValue = (arch, key) => {
    if (key === "efficiency") {
      // Normalized latency efficiency (faster = higher score)
      return Math.round(((38 - arch.latencyMs) / (38 - 32)) * 20 + 75);
    }
    return arch[key];
  };

  const radarSize = 280;
  const radarCenter = radarSize / 2;
  const radarRadius = 96;

  const getPoint = (axisIndex, value, maxVal) => {
    const angle = (Math.PI * 2 * axisIndex) / radarAxes.length - Math.PI / 2;
    const ratio = Math.min(value / maxVal, 1);
    return {
      x: radarCenter + Math.cos(angle) * radarRadius * ratio,
      y: radarCenter + Math.sin(angle) * radarRadius * ratio,
    };
  };

  // Donut Chart for PAD-UFES-20
  const donutSize = 210;
  const donutStroke = 30;
  const donutR = (donutSize - donutStroke) / 2;
  const donutC = 2 * Math.PI * donutR;
  let cumPct = 0;

  return (
    <div className={`mla-suite ${darkTheme ? "theme-dark" : "theme-light"} ${sidebarCollapsed ? "nav-collapsed" : ""}`}>
      {/* Internal Left Section Sidebar */}
      <aside className="mla-sidebar">
        <div className="mla-sidebar-head">
          <div className="mla-brand">
            <img src="/dermai-icon.svg" alt="DermAI" />
            {!sidebarCollapsed && (
              <div>
                <strong>DermAI</strong>
                <span>ML Analytics Suite</span>
              </div>
            )}
          </div>
          <button
            type="button"
            className="mla-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? "Expand section menu" : "Collapse section menu"}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="mla-nav-list">
          {SECTION_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`mla-nav-item ${activeSection === item.id ? "active" : ""}`}
                onClick={() => scrollToSection(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={17} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Analytics Workspace */}
      <div className="mla-main">
        {/* Top Navigation Bar */}
        <header className="mla-topbar">
          <div className="mla-topbar-left">
            <span className="mla-crumb">DermAI / Clinical ML Analytics</span>
            <div className="mla-status-chips">
              <span className="mla-chip cyan">Dataset: PAD-UFES-20</span>
              <span className="mla-chip green">Evaluation: Completed</span>
              <span className="mla-chip indigo">EfficientNet-B0 Selected</span>
              <span className="mla-chip muted">12 Epochs · Locked</span>
            </div>
          </div>

          <div className="mla-topbar-actions">
            <button type="button" className="mla-btn-primary" onClick={downloadCompleteDossierJSON}>
              <Download size={15} />
              <span>Download Report</span>
            </button>
            <button
              type="button"
              className="mla-theme-btn"
              onClick={() => setDarkTheme(!darkTheme)}
              aria-label="Toggle analytics theme"
              title={darkTheme ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkTheme ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        {/* 4. Hero Section */}
        <section id="ml-sec-overview" className="mla-hero">
          <div className="mla-hero-bg-grid" aria-hidden="true" />
          <div className="mla-hero-content">
            <span className="mla-eyebrow">CLINICAL MACHINE LEARNING ANALYTICS</span>
            <h1>Multimodal AI Architecture Benchmark &amp; Evaluation Suite</h1>
            <p>
              Empirical evaluation of four multimodal convolutional architectures fused with 64-dimensional clinical metadata on the PAD-UFES-20 dataset.
            </p>
            <div className="mla-hero-badges">
              <span><Database size={13} /> PAD-UFES-20 Dataset</span>
              <span><Cpu size={13} /> 4 Architectures Evaluated</span>
              <span><Target size={13} /> 460 Held-out Test Cases</span>
              <span><ShieldCheck size={13} /> Patient-Wise Data Splitting</span>
              <span><CheckCircle2 size={13} /> Zero Cross-Partition Patient Overlap</span>
            </div>
          </div>
        </section>

        {/* 5. Executive KPI Dashboard */}
        <section className="mla-kpi-grid">
          <div className="mla-kpi-card">
            <div className="mla-kpi-top">
              <span>Training Accuracy</span>
              <TrendingUp size={17} className="ic-cyan" />
            </div>
            <strong>98.07%</strong>
            <small>Training set fit (1,397 images) — distinct from generalization</small>
            <div className="mla-kpi-bar"><div style={{ width: "98.07%", background: "#22D3EE" }} /></div>
          </div>

          <div className="mla-kpi-card">
            <div className="mla-kpi-top">
              <span>Validation Accuracy</span>
              <CheckCircle2 size={17} className="ic-indigo" />
            </div>
            <strong>77.55%</strong>
            <small>Unbiased checkpoint selection (441 images)</small>
            <div className="mla-kpi-bar"><div style={{ width: "77.55%", background: "#6366F1" }} /></div>
          </div>

          <div className="mla-kpi-card highlight">
            <div className="mla-kpi-top">
              <span>Test Accuracy</span>
              <Target size={17} className="ic-green" />
            </div>
            <strong>76.74%</strong>
            <small>Held-out test generalization (460 patients)</small>
            <div className="mla-kpi-bar"><div style={{ width: "76.74%", background: "#10B981" }} /></div>
          </div>

          <div className="mla-kpi-card">
            <div className="mla-kpi-top">
              <span>Clinical Images</span>
              <Database size={17} className="ic-cyan" />
            </div>
            <strong>2,298</strong>
            <small>Matched smartphone lesions across 1,373 patients</small>
            <div className="mla-kpi-bar"><div style={{ width: "100%", background: "#38BDF8" }} /></div>
          </div>

          <div className="mla-kpi-card">
            <div className="mla-kpi-top">
              <span>Macro Precision</span>
              <Award size={17} className="ic-indigo" />
            </div>
            <strong>73.51%</strong>
            <small>Balanced precision across 6 disease classes</small>
            <div className="mla-kpi-bar"><div style={{ width: "73.51%", background: "#6366F1" }} /></div>
          </div>

          <div className="mla-kpi-card">
            <div className="mla-kpi-top">
              <span>Macro Recall</span>
              <Activity size={17} className="ic-green" />
            </div>
            <strong>70.47%</strong>
            <small>Highest minority-class sensitivity</small>
            <div className="mla-kpi-bar"><div style={{ width: "70.47%", background: "#10B981" }} /></div>
          </div>

          <div className="mla-kpi-card">
            <div className="mla-kpi-top">
              <span>Macro F1-Score</span>
              <BarChart3 size={17} className="ic-cyan" />
            </div>
            <strong>71.86%</strong>
            <small>Best harmonic mean across all 4 backbones</small>
            <div className="mla-kpi-bar"><div style={{ width: "71.86%", background: "#22D3EE" }} /></div>
          </div>

          <div className="mla-kpi-card">
            <div className="mla-kpi-top">
              <span>Inference Latency</span>
              <Zap size={17} className="ic-amber" />
            </div>
            <strong>34.09 ms</strong>
            <small>Fastest measured forward-pass latency</small>
            <div className="mla-kpi-bar"><div style={{ width: "92%", background: "#F59E0B" }} /></div>
          </div>
        </section>

        {/* 6. Section 1.0 – Benchmark & Clinical Decision Matrix */}
        <section id="ml-sec-benchmark" className="mla-panel">
          <div className="mla-panel-head">
            <div>
              <span className="mla-sec-num">1.0 BENCHMARK &amp; CLINICAL DECISION MATRIX</span>
              <h2>Multimodal CNN Benchmark &amp; Clinical Decision Matrix</h2>
              <p>Rigorous comparison across 460 held-out test patients evaluated after 12 identical epochs.</p>
            </div>
            <span className="mla-chip cyan">Click headers to sort</span>
          </div>

          <div className="mla-table-wrap">
            <table className="mla-table">
              <thead>
                <tr>
                  <th>Architecture</th>
                  <th onClick={() => handleSort("testAccuracy")} className="sortable">
                    Test Accuracy <ArrowDownUp size={12} />
                  </th>
                  <th onClick={() => handleSort("macroPrecision")} className="sortable">
                    Macro Precision <ArrowDownUp size={12} />
                  </th>
                  <th onClick={() => handleSort("macroRecall")} className="sortable">
                    Macro Recall <ArrowDownUp size={12} />
                  </th>
                  <th onClick={() => handleSort("macroF1")} className="sortable">
                    Macro F1 <ArrowDownUp size={12} />
                  </th>
                  <th onClick={() => handleSort("trainTimeSec")} className="sortable">
                    Training Time <ArrowDownUp size={12} />
                  </th>
                  <th onClick={() => handleSort("latencyMs")} className="sortable">
                    Latency <ArrowDownUp size={12} />
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedArchitectures.map((arch) => (
                  <tr key={arch.id} className={arch.selected ? "selected-row" : ""}>
                    <td>
                      <div className="mla-arch-name-cell">
                        <span className="mla-dot" style={{ background: arch.color }} />
                        <div>
                          <strong>{arch.name}</strong>
                          {arch.selected && <span className="mla-selected-pill">Selected</span>}
                          <div className="mla-badge-row">
                            {arch.badges.map((b) => (
                              <span key={b} className="mla-mini-badge">{b}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><strong>{arch.testAccuracy.toFixed(2)}%</strong></td>
                    <td>{arch.macroPrecision.toFixed(2)}%</td>
                    <td><strong>{arch.macroRecall.toFixed(2)}%</strong></td>
                    <td><strong>{arch.macroF1.toFixed(2)}%</strong></td>
                    <td>{arch.trainTimeSec.toFixed(1)}s</td>
                    <td>{arch.latencyMs.toFixed(2)}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Why EfficientNet-B0 Was Selected */}
          <div className="mla-selection-box">
            <div className="mla-selection-head">
              <h3>Why EfficientNet-B0 Was Selected</h3>
              <span>Model selection is based on balanced evaluation metrics, not accuracy alone.</span>
            </div>
            <div className="mla-selection-grid">
              <div className="mla-reason-card">
                <span className="mla-reason-num">01</span>
                <h4>Balanced Clinical Performance</h4>
                <p>ResNet50 achieves higher overall accuracy (77.83%), but EfficientNet-B0 delivers better macro recall (70.47%) and macro F1 (71.86%).</p>
              </div>
              <div className="mla-reason-card">
                <span className="mla-reason-num">02</span>
                <h4>Minority-Class Sensitivity</h4>
                <p>EfficientNet-B0 achieves 70.47% macro recall compared with ResNet50&apos;s 64.13%, indicating better overall class-balanced sensitivity.</p>
              </div>
              <div className="mla-reason-card">
                <span className="mla-reason-num">03</span>
                <h4>Computational Efficiency</h4>
                <p>EfficientNet-B0 offers a compact approximately 5.3M parameter architecture and the fastest measured inference latency (34.09 ms).</p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Section 2.0 – Interactive Performance Visualizer */}
        <section id="ml-sec-visualizer" className="mla-panel">
          <div className="mla-panel-head wrap">
            <div>
              <span className="mla-sec-num">2.0 INTERACTIVE PERFORMANCE VISUALIZER</span>
              <h2>Multi-Metric Architecture Visualizations</h2>
              <p>Filter architectures to inspect exact accuracy, F1, precision/recall, training time, latency, and multi-axis radar trade-offs.</p>
            </div>

            <div className="mla-viz-controls">
              <div className="mla-filter-pills">
                <Filter size={14} />
                {[{ id: "all", name: "All Models" }, ...BENCHMARK_ARCHITECTURES].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`mla-filter-btn ${selectedArchId === item.id ? "active" : ""}`}
                    onClick={() => setSelectedArchId(item.id)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <button type="button" className="mla-btn-outline" onClick={downloadChartsSVG}>
                <Download size={14} />
                <span>Download Charts</span>
              </button>
            </div>
          </div>

          <div className="mla-charts-grid">
            {/* A. Architecture Accuracy Comparison */}
            <div className="mla-chart-card">
              <h4>A. Architecture Accuracy Comparison (%)</h4>
              <div className="mla-hbar-list">
                {visibleArchitectures.map((a) => (
                  <div key={a.id} className="mla-hbar-row">
                    <div className="mla-hbar-meta">
                      <span>{a.name}</span>
                      <strong>{a.testAccuracy}%</strong>
                    </div>
                    <div className="mla-hbar-track">
                      <div style={{ width: `${a.testAccuracy}%`, background: a.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* B. Macro F1 Comparison */}
            <div className="mla-chart-card">
              <h4>B. Macro F1-Score Comparison (%)</h4>
              <div className="mla-hbar-list">
                {visibleArchitectures.map((a) => (
                  <div key={a.id} className="mla-hbar-row">
                    <div className="mla-hbar-meta">
                      <span>{a.name} {a.selected ? "★" : ""}</span>
                      <strong>{a.macroF1}%</strong>
                    </div>
                    <div className="mla-hbar-track">
                      <div
                        style={{
                          width: `${a.macroF1}%`,
                          background: a.selected ? "#22D3EE" : "#475569",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* C. Precision vs Recall */}
            <div className="mla-chart-card">
              <h4>C. Macro Precision vs Recall (%)</h4>
              <div className="mla-grouped-list">
                {visibleArchitectures.map((a) => (
                  <div key={a.id} className="mla-grouped-item">
                    <span className="mla-grouped-name">{a.name}</span>
                    <div className="mla-grouped-bars">
                      <div className="mla-mini-bar">
                        <small>Precision {a.macroPrecision}%</small>
                        <div className="mla-hbar-track sm">
                          <div style={{ width: `${a.macroPrecision}%`, background: "#6366F1" }} />
                        </div>
                      </div>
                      <div className="mla-mini-bar">
                        <small>Recall {a.macroRecall}%</small>
                        <div className="mla-hbar-track sm">
                          <div style={{ width: `${a.macroRecall}%`, background: "#10B981" }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* D. Training Time Comparison */}
            <div className="mla-chart-card">
              <h4>D. Training Time Comparison (Seconds)</h4>
              <div className="mla-hbar-list">
                {visibleArchitectures.map((a) => (
                  <div key={a.id} className="mla-hbar-row">
                    <div className="mla-hbar-meta">
                      <span>{a.name}</span>
                      <strong>{a.trainTimeSec}s</strong>
                    </div>
                    <div className="mla-hbar-track">
                      <div style={{ width: `${(a.trainTimeSec / 960) * 100}%`, background: "#F59E0B" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* E. Inference Latency */}
            <div className="mla-chart-card">
              <h4>E. Inference Latency (Milliseconds)</h4>
              <div className="mla-hbar-list">
                {visibleArchitectures.map((a) => (
                  <div key={a.id} className="mla-hbar-row">
                    <div className="mla-hbar-meta">
                      <span>{a.name}</span>
                      <strong>{a.latencyMs} ms</strong>
                    </div>
                    <div className="mla-hbar-track">
                      <div
                        style={{
                          width: `${(a.latencyMs / 40) * 100}%`,
                          background: a.selected ? "#10B981" : "#64748B",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* F. SVG Radar Chart */}
            <div className="mla-chart-card">
              <h4>F. Multi-Axis Capability Radar</h4>
              <div className="mla-radar-wrap">
                <svg width={radarSize} height={radarSize} viewBox={`0 0 ${radarSize} ${radarSize}`}>
                  {[0.4, 0.6, 0.8, 1.0].map((ring) => {
                    const pts = radarAxes
                      .map((_, i) => {
                        const p = getPoint(i, ring * 100, 100);
                        return `${p.x},${p.y}`;
                      })
                      .join(" ");
                    return (
                      <polygon
                        key={ring}
                        points={pts}
                        fill="none"
                        stroke="rgba(148,163,184,0.22)"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {radarAxes.map((axis, i) => {
                    const outer = getPoint(i, 100, 100);
                    const labelPos = getPoint(i, 120, 100);
                    return (
                      <g key={axis.key}>
                        <line
                          x1={radarCenter}
                          y1={radarCenter}
                          x2={outer.x}
                          y2={outer.y}
                          stroke="rgba(148,163,184,0.22)"
                          strokeWidth="1"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="#94A3B8"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {axis.label}
                        </text>
                      </g>
                    );
                  })}

                  {visibleArchitectures.map((arch) => {
                    const pts = radarAxes
                      .map((axis, i) => {
                        const val = getRadarValue(arch, axis.key);
                        const p = getPoint(i, val, axis.max);
                        return `${p.x},${p.y}`;
                      })
                      .join(" ");
                    return (
                      <polygon
                        key={arch.id}
                        points={pts}
                        fill={arch.color}
                        fillOpacity={arch.selected ? "0.24" : "0.1"}
                        stroke={arch.color}
                        strokeWidth={arch.selected ? "2.4" : "1.5"}
                      />
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Section 3.0 – Dataset Analytics */}
        <section id="ml-sec-dataset" className="mla-panel">
          <div className="mla-panel-head">
            <div>
              <span className="mla-sec-num">3.0 DATASET ANALYTICS</span>
              <h2>PAD-UFES-20 Clinical Dataset Analytics &amp; Cohort Distribution</h2>
              <p>Patient-stratified clinical smartphone lesion dataset across 6 diagnostic classes.</p>
            </div>
          </div>

          <div className="mla-ds-stats-row">
            <div className="mla-ds-stat"><span>Total Images</span><strong>2,298</strong></div>
            <div className="mla-ds-stat"><span>Unique Patients</span><strong>1,373</strong></div>
            <div className="mla-ds-stat"><span>Diagnostic Classes</span><strong>6</strong></div>
            <div className="mla-ds-stat"><span>Matched Records</span><strong>2,298</strong></div>
            <div className="mla-ds-stat"><span>Missing Matches</span><strong>0</strong></div>
            <div className="mla-ds-stat"><span>Duplicate Records</span><strong>0</strong></div>
          </div>

          <div className="mla-ds-grid">
            {/* Donut Chart */}
            <div className="mla-chart-card">
              <h4>Disease Distribution (2,298 Clinical Images)</h4>
              <div className="mla-donut-flex">
                <div className="mla-donut-box">
                  <svg width={donutSize} height={donutSize} viewBox={`0 0 ${donutSize} ${donutSize}`}>
                    <circle
                      cx={donutSize / 2}
                      cy={donutSize / 2}
                      r={donutR}
                      fill="transparent"
                      stroke="rgba(148,163,184,0.12)"
                      strokeWidth={donutStroke}
                    />
                    {PAD_DATASET_CLASSES.map((cls) => {
                      const pct = cls.pct / 100;
                      const dash = `${pct * donutC} ${donutC}`;
                      const offset = -cumPct * donutC;
                      cumPct += pct;
                      return (
                        <circle
                          key={cls.code}
                          cx={donutSize / 2}
                          cy={donutSize / 2}
                          r={donutR}
                          fill="transparent"
                          stroke={cls.color}
                          strokeWidth={hoveredDisease?.code === cls.code ? donutStroke + 5 : donutStroke}
                          strokeDasharray={dash}
                          strokeDashoffset={offset}
                          transform={`rotate(-90 ${donutSize / 2} ${donutSize / 2})`}
                          style={{ cursor: "pointer", transition: "stroke-width 0.16s ease" }}
                          onMouseEnter={() => setHoveredDisease(cls)}
                          onMouseLeave={() => setHoveredDisease(null)}
                        />
                      );
                    })}
                  </svg>
                  <div className="mla-donut-center">
                    <strong>{hoveredDisease ? hoveredDisease.count : "2,298"}</strong>
                    <span>{hoveredDisease ? `${hoveredDisease.code} (${hoveredDisease.pct}%)` : "6 Classes"}</span>
                  </div>
                </div>

                <div className="mla-donut-legend">
                  {PAD_DATASET_CLASSES.map((cls) => (
                    <div
                      key={cls.code}
                      className={`mla-legend-item ${hoveredDisease?.code === cls.code ? "hovered" : ""}`}
                      onMouseEnter={() => setHoveredDisease(cls)}
                      onMouseLeave={() => setHoveredDisease(null)}
                    >
                      <div className="mla-legend-left">
                        <span className="mla-dot" style={{ background: cls.color }} />
                        <span><strong>{cls.code}</strong> – {cls.name}</span>
                      </div>
                      <strong>{cls.count} <em>({cls.pct}%)</em></strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Patient-Wise Data Partitioning + Leakage Prevention */}
            <div className="mla-partition-col">
              <div className="mla-chart-card">
                <h4>Patient-Wise Data Partitioning</h4>
                <div className="mla-stacked-bar">
                  {PARTITIONS.map((p) => (
                    <div
                      key={p.name}
                      style={{ width: `${p.pct}%`, background: p.color }}
                      title={`${p.name}: ${p.count} (${p.pct}%)`}
                    />
                  ))}
                </div>
                <div className="mla-partition-cards">
                  {PARTITIONS.map((p) => (
                    <div key={p.name} className="mla-part-card">
                      <div className="mla-part-top">
                        <span className="mla-dot" style={{ background: p.color }} />
                        <strong>{p.name}</strong>
                      </div>
                      <div className="mla-part-val">{p.count.toLocaleString()} ({p.pct}%)</div>
                      <p>{p.purpose}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mla-integrity-card">
                <div className="mla-integrity-head">
                  <ShieldCheck size={22} className="ic-green" />
                  <div>
                    <h4>Patient-Wise Data Leakage Prevention</h4>
                    <p>Multiple images belonging to one patient are strictly kept within the same partition.</p>
                  </div>
                </div>
                <div className="mla-integrity-badges">
                  <span>✓ Patient-level stratification</span>
                  <span>✓ Zero patient overlap across partitions</span>
                  <span>✓ 2,298 matched records</span>
                  <span>✓ 0 missing matches</span>
                  <span>✓ 0 duplicate records</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Section 4.0 – Architecture Deep-Dives */}
        <section id="ml-sec-deepdive" className="mla-panel">
          <div className="mla-panel-head">
            <div>
              <span className="mla-sec-num">4.0 ARCHITECTURE DEEP-DIVES</span>
              <h2>Multimodal Architecture Specifications &amp; Fusion Pipeline</h2>
              <p>Inspect layer dimensions, parameter counts, and expandable multimodal fusion details.</p>
            </div>
          </div>

          {/* Connected Architecture Flow Diagram */}
          <div className="mla-flow-diagram">
            <div className="mla-flow-row">
              <div className="mla-flow-node">Mobile Image</div>
              <ArrowRight size={16} className="mla-flow-arrow" />
              <div className="mla-flow-node accent">CNN Feature Extractor</div>
              <ArrowRight size={16} className="mla-flow-arrow" />
              <div className="mla-flow-node">Image Embedding</div>
            </div>
            <div className="mla-flow-row">
              <div className="mla-flow-node">64 Clinical Features</div>
              <ArrowRight size={16} className="mla-flow-arrow" />
              <div className="mla-flow-node accent-indigo">Metadata Processing Branch</div>
              <ArrowRight size={16} className="mla-flow-arrow" />
              <div className="mla-flow-node">Clinical Embedding</div>
            </div>
            <div className="mla-flow-row merge">
              <div className="mla-flow-node highlight">Image + Clinical Embeddings</div>
              <ArrowRight size={16} className="mla-flow-arrow" />
              <div className="mla-flow-node accent">Multimodal Fusion (320-d)</div>
              <ArrowRight size={16} className="mla-flow-arrow" />
              <div className="mla-flow-node">Classification Head</div>
              <ArrowRight size={16} className="mla-flow-arrow" />
              <div className="mla-flow-node success">Six Disease Classes</div>
            </div>
          </div>

          <div className="mla-arch-cards-grid">
            {BENCHMARK_ARCHITECTURES.map((arch) => {
              const isOpen = !!expandedArchs[arch.id];
              return (
                <article key={arch.id} className={`mla-arch-card ${arch.selected ? "selected" : ""}`}>
                  <div className="mla-arch-card-top">
                    <div>
                      <span className="mla-arch-status" style={{ color: arch.color }}>{arch.status}</span>
                      <h3>{arch.name}</h3>
                    </div>
                    <span className="mla-param-pill">{arch.params}</span>
                  </div>

                  <p className="mla-arch-desc">{arch.description}</p>

                  <div className="mla-arch-mini-grid">
                    <div><span>Accuracy</span><strong>{arch.testAccuracy}%</strong></div>
                    <div><span>Macro F1</span><strong>{arch.macroF1}%</strong></div>
                    <div><span>Macro Recall</span><strong>{arch.macroRecall}%</strong></div>
                    <div><span>Latency</span><strong>{arch.latencyMs} ms</strong></div>
                    <div><span>Feature Dim</span><strong>{arch.featureDim}</strong></div>
                    <div><span>Fused Head</span><strong>{arch.fusedDim}-d</strong></div>
                  </div>

                  <button
                    type="button"
                    className="mla-expand-btn"
                    onClick={() => toggleArchExpand(arch.id)}
                  >
                    <span>{isOpen ? "Hide Architecture Details" : "View Architecture Details"}</span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isOpen && (
                    <div className="mla-arch-details">
                      <div><strong>Backbone:</strong> {arch.details.backbone}</div>
                      <div><strong>Image Extraction:</strong> {arch.details.imageExtraction}</div>
                      <div><strong>Metadata Branch:</strong> {arch.details.metadataBranch}</div>
                      <div><strong>Fusion Mechanism:</strong> {arch.details.fusion}</div>
                      <div><strong>Classification Head:</strong> {arch.details.head}</div>
                      <div><strong>Output Classes:</strong> {arch.details.classes}</div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* 10. Reports & Documentation */}
        <section id="ml-sec-reports" className="mla-panel">
          <div className="mla-panel-head">
            <div>
              <span className="mla-sec-num">5.0 REPORTS &amp; DOCUMENTATION</span>
              <h2>Research Report Center</h2>
              <p>Export verified benchmark tables, dataset statistics, performance figures, and evaluation summaries.</p>
            </div>
          </div>

          <div className="mla-reports-grid">
            <div className="mla-report-card">
              <FileText size={22} className="ic-cyan" />
              <div>
                <h4>Complete Benchmark Dossier</h4>
                <p>Full JSON export containing dataset partitions, KPIs, and all 4 architecture metrics.</p>
              </div>
              <button type="button" className="mla-btn-outline" onClick={downloadCompleteDossierJSON}>
                <Download size={14} /> JSON
              </button>
            </div>

            <div className="mla-report-card">
              <FileSpreadsheet size={22} className="ic-indigo" />
              <div>
                <h4>Architecture Comparison Report</h4>
                <p>CSV table comparing Accuracy, Precision, Recall, F1, Training Time, and Latency.</p>
              </div>
              <button type="button" className="mla-btn-outline" onClick={downloadBenchmarkCSV}>
                <Download size={14} /> CSV
              </button>
            </div>

            <div className="mla-report-card">
              <PieChart size={22} className="ic-green" />
              <div>
                <h4>Dataset Distribution Report</h4>
                <p>CSV breakdown of PAD-UFES-20 class counts and percentages across 2,298 images.</p>
              </div>
              <button type="button" className="mla-btn-outline" onClick={downloadDatasetCSV}>
                <Download size={14} /> CSV
              </button>
            </div>

            <div className="mla-report-card">
              <BarChart3 size={22} className="ic-amber" />
              <div>
                <h4>Performance Charts</h4>
                <p>High-resolution vector SVG chart comparing test accuracy and Macro F1 across models.</p>
              </div>
              <button type="button" className="mla-btn-outline" onClick={downloadChartsSVG}>
                <Download size={14} /> SVG
              </button>
            </div>

            <div className="mla-report-card">
              <BrainCircuit size={22} className="ic-cyan" />
              <div>
                <h4>Model Evaluation Summary</h4>
                <p>Printable clinical evaluation PDF report formatted for academic &amp; mentor review.</p>
              </div>
              <button type="button" className="mla-btn-outline" onClick={downloadPrintablePDF}>
                <Download size={14} /> PDF
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
