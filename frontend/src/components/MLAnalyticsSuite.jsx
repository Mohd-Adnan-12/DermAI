import React, { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownUp,
  Award,
  BarChart3,
  CheckCircle2,
  Database,
  Download,
  Moon,
  PieChart,
  ShieldCheck,
  Sun,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";

const BENCHMARK_ARCHITECTURES = [
  {
    id: "effnet",
    name: "EfficientNet-B0",
    selected: true,
    testAccuracy: 76.74,
    macroPrecision: 73.51,
    macroRecall: 70.47,
    macroF1: 71.86,
    trainTimeSec: 918.8,
    latencyMs: 34.09,
    color: "#22D3EE",
    badges: ["Best Recall", "Best F1", "Fastest Inference"],
  },
  {
    id: "resnet50",
    name: "ResNet50",
    selected: false,
    testAccuracy: 77.83,
    macroPrecision: 74.7,
    macroRecall: 64.13,
    macroF1: 67.47,
    trainTimeSec: 936.8,
    latencyMs: 36.19,
    color: "#6366F1",
    badges: ["Best Accuracy"],
  },
  {
    id: "mobilenet",
    name: "MobileNetV2",
    selected: false,
    testAccuracy: 72.39,
    macroPrecision: 68.41,
    macroRecall: 67.23,
    macroF1: 67.46,
    trainTimeSec: 953.2,
    latencyMs: 36.26,
    color: "#F59E0B",
    badges: [],
  },
  {
    id: "convnext",
    name: "ConvNeXt-Tiny",
    selected: false,
    testAccuracy: 75.65,
    macroPrecision: 70.56,
    macroRecall: 66.22,
    macroF1: 67.63,
    trainTimeSec: 941.3,
    latencyMs: 36.14,
    color: "#10B981",
    badges: [],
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
  { name: "Training Partition", count: 1397, pct: 60.8, color: "#22D3EE", purpose: "Supervised multimodal training across 1,397 images." },
  { name: "Validation Partition", count: 441, pct: 19.2, color: "#6366F1", purpose: "Hyperparameter tuning and checkpoint selection." },
  { name: "Held-Out Test Partition", count: 460, pct: 20.0, color: "#10B981", purpose: "Unbiased evaluation on 460 unseen patients." },
];

export default function MLAnalyticsSuite() {
  const [darkTheme, setDarkTheme] = useState(true);
  const [sortField, setSortField] = useState("macroF1");
  const [sortAsc, setSortAsc] = useState(false);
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

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === "latencyMs" || field === "trainTimeSec");
    }
  };

  const downloadBenchmarkCSV = () => {
    const headers = [
      "Architecture",
      "Selected",
      "Test_Accuracy_Pct",
      "Macro_Precision_Pct",
      "Macro_Recall_Pct",
      "Macro_F1_Pct",
      "Training_Time_Sec",
      "Inference_Latency_Ms",
    ];
    const rows = BENCHMARK_ARCHITECTURES.map((a) => [
      a.name,
      a.selected ? "Yes" : "No",
      a.testAccuracy,
      a.macroPrecision,
      a.macroRecall,
      a.macroF1,
      a.trainTimeSec,
      a.latencyMs,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "DermAI_Model_Comparison.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const donutSize = 200;
  const donutStroke = 28;
  const donutR = (donutSize - donutStroke) / 2;
  const donutC = 2 * Math.PI * donutR;
  let cumPct = 0;

  return (
    <div className={`mla-suite ${darkTheme ? "theme-dark" : "theme-light"}`} style={{ minHeight: "auto" }}>
      <div className="mla-main">
        {/* Top Bar */}
        <header className="mla-topbar">
          <div className="mla-topbar-left">
            <span className="mla-crumb">DermAI / Clinical ML Analytics</span>
            <div className="mla-status-chips">
              <span className="mla-chip cyan">Dataset: PAD-UFES-20</span>
              <span className="mla-chip indigo">EfficientNet-B0 Selected</span>
              <span className="mla-chip green">20 Epochs (Final) · 12 Epochs (Benchmark)</span>
            </div>
          </div>

          <div className="mla-topbar-actions">
            <button type="button" className="mla-btn-primary" onClick={downloadBenchmarkCSV}>
              <Download size={15} />
              <span>Export CSV</span>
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

        {/* EfficientNet-B0 Metrics */}
        <section>
          <div className="mla-panel-head" style={{ marginBottom: "14px" }}>
            <div>
              <span className="mla-sec-num">SELECTED PRODUCTION MODEL</span>
              <h2>EfficientNet-B0 Performance Metrics</h2>
              <p>Multimodal CNN + 64-dim clinical metadata evaluated on PAD-UFES-20 (460 held-out test patients).</p>
            </div>
          </div>

          <div className="mla-kpi-grid">
            <div className="mla-kpi-card">
              <div className="mla-kpi-top">
                <span>Training Accuracy</span>
                <TrendingUp size={17} className="ic-cyan" />
              </div>
              <strong>98.07%</strong>
              <small>Training set fit (1,397 images)</small>
              <div className="mla-kpi-bar"><div style={{ width: "98.07%", background: "#22D3EE" }} /></div>
            </div>

            <div className="mla-kpi-card">
              <div className="mla-kpi-top">
                <span>Validation Accuracy</span>
                <CheckCircle2 size={17} className="ic-indigo" />
              </div>
              <strong>77.55%</strong>
              <small>Validation checkpoint (441 images)</small>
              <div className="mla-kpi-bar"><div style={{ width: "77.55%", background: "#6366F1" }} /></div>
            </div>

            <div className="mla-kpi-card highlight">
              <div className="mla-kpi-top">
                <span>Test Accuracy</span>
                <Target size={17} className="ic-green" />
              </div>
              <strong>76.74%</strong>
              <small>Held-out test set (460 patients)</small>
              <div className="mla-kpi-bar"><div style={{ width: "76.74%", background: "#10B981" }} /></div>
            </div>

            <div className="mla-kpi-card">
              <div className="mla-kpi-top">
                <span>Clinical Images</span>
                <Database size={17} className="ic-cyan" />
              </div>
              <strong>2,298</strong>
              <small>6 skin classes · 1,373 patients</small>
              <div className="mla-kpi-bar"><div style={{ width: "100%", background: "#38BDF8" }} /></div>
            </div>

            <div className="mla-kpi-card">
              <div className="mla-kpi-top">
                <span>Macro Precision</span>
                <Award size={17} className="ic-indigo" />
              </div>
              <strong>73.51%</strong>
              <small>Balanced precision across 6 classes</small>
              <div className="mla-kpi-bar"><div style={{ width: "73.51%", background: "#6366F1" }} /></div>
            </div>

            <div className="mla-kpi-card">
              <div className="mla-kpi-top">
                <span>Macro Recall</span>
                <Activity size={17} className="ic-green" />
              </div>
              <strong>70.47%</strong>
              <small>Highest sensitivity across classes</small>
              <div className="mla-kpi-bar"><div style={{ width: "70.47%", background: "#10B981" }} /></div>
            </div>

            <div className="mla-kpi-card">
              <div className="mla-kpi-top">
                <span>Macro F1-Score</span>
                <BarChart3 size={17} className="ic-cyan" />
              </div>
              <strong>71.86%</strong>
              <small>Best harmonic balance across models</small>
              <div className="mla-kpi-bar"><div style={{ width: "71.86%", background: "#22D3EE" }} /></div>
            </div>

            <div className="mla-kpi-card">
              <div className="mla-kpi-top">
                <span>Inference Latency</span>
                <Zap size={17} className="ic-amber" />
              </div>
              <strong>34.09 ms</strong>
              <small>Fastest forward-pass latency</small>
              <div className="mla-kpi-bar"><div style={{ width: "92%", background: "#F59E0B" }} /></div>
            </div>
          </div>
        </section>

        {/* Comparison Table of All Models */}
        <section className="mla-panel">
          <div className="mla-panel-head">
            <div>
              <span className="mla-sec-num">BENCHMARK COMPARISON</span>
              <h2>All Models Comparison Table</h2>
              <p>Comparison across 460 held-out test patients evaluated after 12 identical epochs.</p>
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
                          {arch.badges.length > 0 && (
                            <div className="mla-badge-row">
                              {arch.badges.map((b) => (
                                <span key={b} className="mla-mini-badge">{b}</span>
                              ))}
                            </div>
                          )}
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
        </section>

        {/* Dataset Analysis */}
        <section className="mla-panel">
          <div className="mla-panel-head">
            <div>
              <span className="mla-sec-num">DATASET ANALYSIS</span>
              <h2>PAD-UFES-20 Dataset Analytics &amp; Partitioning</h2>
              <p>Patient-wise stratified smartphone lesion dataset across 6 diagnostic classes.</p>
            </div>
            <span className="mla-chip green">Zero Patient Overlap</span>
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
            <div className="mla-chart-card">
              <h4><PieChart size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />Disease Distribution (2,298 Images)</h4>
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
                  <ShieldCheck size={20} className="ic-green" />
                  <div>
                    <h4>Patient-Wise Data Leakage Prevention</h4>
                    <p>Multiple images belonging to one patient are strictly kept within the same partition.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
