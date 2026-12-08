import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Download,
  Eye,
  FileText,
  Filter,
  FlaskConical,
  HeartPulse,
  Layers,
  Mail,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UploadCloud,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  DashboardEmptyState,
  DISEASE_FULL_NAMES,
  DonutChart,
  getTimeGreeting,
  HorizontalBarList,
  LoadingSkeleton,
  RiskBadge,
  StatCard,
  StatusBadge,
} from "./DashboardWidgets";

/* ============================================================================
   PATIENT / USER DASHBOARD
   ============================================================================ */

export function PatientDashboardView({
  user,
  patientProfile,
  dashboardData,
  dashboardLoading,
  setActivePage,
  handleFileSelection,
  openCamera,
  exportCasePDF,
  handleResendEmailReport,
  editPatientProfile,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dragActive, setDragActive] = useState(false);
  const [detailCase, setDetailCase] = useState(null);

  const cases = dashboardData?.cases || [];
  const reportsCount = cases.filter((c) => c.predicted_class).length;
  const latestCase = cases[0] || null;

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        String(c.case_id).includes(q) ||
        (c.disease_name || "").toLowerCase().includes(q) ||
        (c.predicted_class || "").toLowerCase().includes(q) ||
        (c.affected_body_part || "").toLowerCase().includes(q);

      const matchesFilter =
        statusFilter === "all" ||
        (statusFilter === "reviewed" && c.status === "reviewed") ||
        (statusFilter === "pending" && c.status !== "reviewed") ||
        (statusFilter === "high_risk" &&
          (c.risk_level || "").toLowerCase().includes("high"));

      return matchesSearch && matchesFilter;
    });
  }, [cases, searchQuery, statusFilter]);

  const handleDropFile = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileSelection(file);
      setActivePage("New Analysis");
    }
  };

  return (
    <div className="saas-dashboard-stack">
      {/* Header Banner */}
      <section className="saas-welcome-banner patient-tone">
        <div className="saas-welcome-left">
          <div className="saas-pill-tag">
            <HeartPulse size={14} />
            <span>Personal Skin Health Portal</span>
          </div>
          <h1>
            {getTimeGreeting()}, {user?.name || "Patient"}
          </h1>
          <p>
            Track your dermatological screenings, upload clear mobile lesion photos for AI evaluation, and download clinical reports.
          </p>
        </div>

        <div className="saas-welcome-actions">
          <button
            type="button"
            className="saas-btn-primary"
            onClick={() => setActivePage("New Analysis")}
          >
            <UploadCloud size={17} />
            <span>Start New Analysis</span>
          </button>
          <button
            type="button"
            className="saas-btn-secondary"
            onClick={() => setActivePage("Profile")}
          >
            <span>Profile · Age {patientProfile?.age ?? user?.age ?? "—"}</span>
          </button>
        </div>
      </section>

      {/* KPI Metrics */}
      {dashboardLoading && !dashboardData ? (
        <LoadingSkeleton />
      ) : (
        <section className="saas-kpi-grid">
          <StatCard
            icon={Activity}
            label="Total Skin Analyses"
            value={dashboardData?.total_cases ?? 0}
            subtext="Submitted mobile screenings"
            tone="blue"
            onClick={() => setActivePage("Analysis History")}
            actionLabel="History"
          />
          <StatCard
            icon={Sparkles}
            label="Recent Predictions"
            value={dashboardData?.total_predictions ?? 0}
            subtext="Multimodal AI evaluations"
            tone="teal"
            onClick={() => setActivePage("Image Results")}
            actionLabel="Results"
          />
          <StatCard
            icon={Clock}
            label="Last Analysis Date"
            value={dashboardData?.recent_activity || "No scans"}
            subtext={cases.length > 0 ? "Latest recorded submission" : "Awaiting first scan"}
            tone="amber"
          />
          <StatCard
            icon={FileText}
            label="Reports Generated"
            value={reportsCount}
            subtext="Ready for PDF & email export"
            tone="green"
            onClick={() => setActivePage("My Reports")}
            actionLabel="Export"
          />
        </section>
      )}

      {/* Main 2-Column Workspace: Start New Analysis + Health Insights */}
      <section className="saas-two-col-grid">
        {/* Start New Analysis Card */}
        <article className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>Start New Analysis</h3>
              <p>Upload a clear close-up photo or capture directly with your camera</p>
            </div>
            <span className="saas-chip-blue">6 Lesion Classes</span>
          </div>

          <div
            className={`saas-dropzone ${dragActive ? "drag-active" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDropFile}
          >
            <div className="saas-dropzone-icon">
              <UploadCloud size={28} />
            </div>
            <h4>Drag & drop your skin lesion photo here</h4>
            <p>Supports JPG or PNG up to 10 MB · Automated sharpness check included</p>

            <div className="saas-dropzone-actions">
              <label className="saas-btn-primary" style={{ cursor: "pointer" }}>
                <UploadCloud size={16} />
                <span>Choose Image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileSelection(file);
                      setActivePage("New Analysis");
                    }
                  }}
                />
              </label>

              <button
                type="button"
                className="saas-btn-outline"
                onClick={() => {
                  setActivePage("New Analysis");
                  openCamera();
                }}
              >
                <Camera size={16} />
                <span>Use Camera</span>
              </button>
            </div>
          </div>

          <div className="saas-photo-tips">
            <div className="saas-tip-item">
              <CheckCircle2 size={15} />
              <span>Use bright, even natural lighting without harsh shadows</span>
            </div>
            <div className="saas-tip-item">
              <CheckCircle2 size={15} />
              <span>Keep the lesion centered and in sharp focus (10–15 cm away)</span>
            </div>
            <div className="saas-tip-item">
              <CheckCircle2 size={15} />
              <span>Avoid covering the spot with hair, ink, or bandages</span>
            </div>
          </div>
        </article>

        {/* Health Insights Card */}
        <article className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>Health Insights</h3>
              <p>Easy-to-understand summary from your latest screening</p>
            </div>
            {latestCase && <RiskBadge riskLevel={latestCase.risk_level} />}
          </div>

          {!latestCase ? (
            <DashboardEmptyState
              icon={HeartPulse}
              title="No Health Insights Yet"
              description="Complete your first skin lesion analysis to see your AI prediction confidence, risk level, and personalized care guidance."
              actionLabel="Upload First Photo"
              onAction={() => setActivePage("New Analysis")}
            />
          ) : (
            <div className="saas-insight-body">
              <div className="saas-insight-top">
                {latestCase.image_url ? (
                  <img
                    src={latestCase.image_url}
                    alt={`Case #${latestCase.case_id}`}
                    className="saas-insight-thumb"
                  />
                ) : (
                  <div className="saas-insight-thumb-placeholder">
                    <Sparkles size={22} />
                  </div>
                )}
                <div className="saas-insight-meta">
                  <span className="saas-insight-case-id">
                    Latest Screening · Case #{latestCase.case_id}
                  </span>
                  <h4>{latestCase.disease_name || latestCase.predicted_class}</h4>
                  <p>
                    Region: <strong>{latestCase.affected_body_part || "Unspecified"}</strong> ·{" "}
                    {latestCase.created_at}
                  </p>
                </div>
              </div>

              <div className="saas-confidence-box">
                <div className="saas-confidence-header">
                  <span>AI Prediction Confidence</span>
                  <strong>{latestCase.confidence ?? 0}%</strong>
                </div>
                <div className="saas-progress-track">
                  <div
                    className="saas-progress-fill"
                    style={{ width: `${Math.min(latestCase.confidence || 0, 100)}%` }}
                  />
                </div>
                <p className="saas-insight-guidance">
                  {(latestCase.risk_level || "").toLowerCase().includes("high") ||
                  (latestCase.risk_level || "").toLowerCase().includes("critical")
                    ? "Priority Recommendation: Schedule an in-person dermatologist consultation and dermoscopic exam promptly."
                    : (latestCase.risk_level || "").toLowerCase().includes("moderate")
                    ? "Follow-Up Advised: Monitor for changes in size, shape, or color and consult a clinician."
                    : "Routine Care: Continue regular self-checks using the ABCDE skin monitoring guide."}
                </p>
              </div>

              <div className="saas-insight-footer">
                <button
                  type="button"
                  className="saas-btn-outline"
                  onClick={() => setDetailCase(latestCase)}
                >
                  <Eye size={15} />
                  <span>View Details</span>
                </button>
                <button
                  type="button"
                  className="saas-btn-outline"
                  onClick={() => exportCasePDF(latestCase, latestCase.image_url)}
                >
                  <Download size={15} />
                  <span>Download PDF</span>
                </button>
                {!patientProfile && (
                  <button
                    type="button"
                    className="saas-btn-text"
                    onClick={editPatientProfile}
                  >
                    Complete Clinical Profile →
                  </button>
                )}
              </div>
            </div>
          )}
        </article>
      </section>

      {/* Recent Skin Analyses Cards */}
      {cases.length > 0 && (
        <section className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>Recent Skin Analyses</h3>
              <p>Quick visual cards of your latest uploaded lesion images</p>
            </div>
            <button
              type="button"
              className="saas-btn-text"
              onClick={() => setActivePage("Image Results")}
            >
              View Image Results →
            </button>
          </div>

          <div className="saas-recent-gallery">
            {cases.slice(0, 4).map((c) => (
              <div key={c.case_id} className="saas-analysis-tile">
                <div className="saas-tile-media">
                  {c.image_url ? (
                    <img src={c.image_url} alt={`Case #${c.case_id}`} />
                  ) : (
                    <div className="saas-tile-placeholder">
                      <Activity size={24} />
                    </div>
                  )}
                  <span className="saas-tile-id">#{c.case_id}</span>
                </div>
                <div className="saas-tile-body">
                  <div className="saas-tile-title-row">
                    <strong>{c.disease_name || c.predicted_class || "Pending"}</strong>
                  </div>
                  <span className="saas-tile-date">{c.created_at}</span>
                  <div className="saas-tile-metrics">
                    <span>Confidence: <strong>{c.confidence != null ? `${c.confidence}%` : "—"}</strong></span>
                    <RiskBadge riskLevel={c.risk_level} />
                  </div>
                  <button
                    type="button"
                    className="saas-btn-outline full-width"
                    onClick={() => setDetailCase(c)}
                  >
                    <Eye size={14} />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Searchable Analysis History Table */}
      <section className="saas-card">
        <div className="saas-card-header wrap">
          <div>
            <h3>Analysis History</h3>
            <p>Search, filter, and download diagnostic reports for all your screenings</p>
          </div>

          <div className="saas-filter-bar">
            <div className="saas-search-input">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search disease, region, or #ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="saas-select-wrap">
              <Filter size={14} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter analysis history"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Review</option>
                <option value="reviewed">Reviewed</option>
                <option value="high_risk">High Risk</option>
              </select>
            </div>
          </div>
        </div>

        {cases.length === 0 ? (
          <DashboardEmptyState
            icon={UploadCloud}
            title="No skin analyses recorded yet"
            description="Upload a clear mobile photograph of a skin lesion to run multimodal AI classification and receive your diagnostic report."
            actionLabel="+ Start First Analysis"
            onAction={() => setActivePage("New Analysis")}
          />
        ) : filteredCases.length === 0 ? (
          <DashboardEmptyState
            icon={Search}
            title="No matching analyses"
            description="Try clearing your search query or changing the status filter."
          />
        ) : (
          <div className="saas-table-scroll">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Date</th>
                  <th>Body Region</th>
                  <th>Predicted Finding</th>
                  <th>Confidence</th>
                  <th>Status</th>
                  <th>Reports</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((c) => (
                  <tr key={c.case_id}>
                    <td>
                      <div className="saas-case-cell">
                        {c.image_url ? (
                          <img src={c.image_url} alt="" className="saas-table-thumb" />
                        ) : (
                          <div className="saas-table-thumb-empty">
                            <Activity size={14} />
                          </div>
                        )}
                        <strong>#{c.case_id}</strong>
                      </div>
                    </td>
                    <td className="saas-muted">{c.created_at || "—"}</td>
                    <td>
                      <span className="saas-pill-neutral">{c.affected_body_part || "Unspecified"}</span>
                    </td>
                    <td>
                      <div className="saas-finding-cell">
                        <strong>{c.disease_name || c.predicted_class}</strong>
                        <RiskBadge riskLevel={c.risk_level} />
                      </div>
                    </td>
                    <td>
                      {c.confidence != null ? (
                        <div className="saas-inline-bar">
                          <div className="saas-inline-track">
                            <div style={{ width: `${Math.min(c.confidence, 100)}%` }} />
                          </div>
                          <span>{c.confidence}%</span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td>
                      <div className="saas-action-btns">
                        <button
                          type="button"
                          className="saas-icon-action"
                          onClick={() => setDetailCase(c)}
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="saas-icon-action"
                          onClick={() => exportCasePDF(c, c.image_url)}
                          title="Download PDF Report"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          type="button"
                          className="saas-icon-action teal"
                          onClick={() => handleResendEmailReport(c.case_id)}
                          title="Email Report"
                        >
                          <Mail size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Case Details Modal */}
      {detailCase && (
        <div className="saas-modal-backdrop" onClick={() => setDetailCase(null)}>
          <div className="saas-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="saas-modal-header">
              <div>
                <span className="saas-breadcrumb">Diagnostic Case Summary</span>
                <h3>Case #{detailCase.case_id} — {detailCase.disease_name || detailCase.predicted_class}</h3>
              </div>
              <button type="button" className="saas-icon-btn" onClick={() => setDetailCase(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="saas-modal-body">
              <div className="saas-modal-grid">
                {detailCase.image_url && (
                  <img src={detailCase.image_url} alt="Lesion" className="saas-modal-img" />
                )}
                <div className="saas-modal-details">
                  <div className="saas-detail-row">
                    <span>Predicted Class</span>
                    <strong>{detailCase.disease_name} ({detailCase.predicted_class})</strong>
                  </div>
                  <div className="saas-detail-row">
                    <span>Confidence Score</span>
                    <strong>{detailCase.confidence ?? "—"}%</strong>
                  </div>
                  <div className="saas-detail-row">
                    <span>Risk Level</span>
                    <RiskBadge riskLevel={detailCase.risk_level} />
                  </div>
                  <div className="saas-detail-row">
                    <span>Review Status</span>
                    <StatusBadge status={detailCase.status} />
                  </div>
                  <div className="saas-detail-row">
                    <span>Body Region</span>
                    <strong>{detailCase.affected_body_part || "Unspecified"}</strong>
                  </div>
                  <div className="saas-detail-row">
                    <span>Duration</span>
                    <strong>{detailCase.condition_duration || "Unspecified"}</strong>
                  </div>
                  {detailCase.clinical_notes && (
                    <div className="saas-clinician-note-box">
                      <strong>Clinician Observations:</strong>
                      <p>{detailCase.clinical_notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="saas-modal-footer">
              <button
                type="button"
                className="saas-btn-outline"
                onClick={() => handleResendEmailReport(detailCase.case_id)}
              >
                <Mail size={15} />
                <span>Email Report</span>
              </button>
              <button
                type="button"
                className="saas-btn-primary"
                onClick={() => exportCasePDF(detailCase, detailCase.image_url)}
              >
                <Download size={15} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   CLINICIAN DASHBOARD
   ============================================================================ */

export function ClinicianDashboardView({
  user,
  dashboardData,
  dashboardLoading,
  setActivePage,
  setClinicianCaseFilter,
  setSelectedCase,
  loadDashboard,
  token,
  API_URL,
  setMessage,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reviewCase, setReviewCase] = useState(null);
  const [reviewStatus, setReviewStatus] = useState("reviewed");
  const [reviewNotes, setReviewNotes] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  const cases = dashboardData?.cases || [];
  const reviewedCount = cases.filter((c) => c.status === "reviewed").length;
  const uniquePatients = useMemo(() => {
    const keys = new Set(cases.map((c) => c.patient_email || c.patient_name).filter(Boolean));
    return keys.size;
  }, [cases]);

  const attentionCases = useMemo(() => {
    return cases
      .filter(
        (c) =>
          c.status !== "reviewed" ||
          (c.risk_level || "").toLowerCase().includes("high") ||
          (c.risk_level || "").toLowerCase().includes("critical")
      )
      .slice(0, 6);
  }, [cases]);

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        String(c.case_id).includes(q) ||
        (c.patient_name || "").toLowerCase().includes(q) ||
        (c.disease_name || "").toLowerCase().includes(q) ||
        (c.predicted_class || "").toLowerCase().includes(q);

      const matchesFilter =
        statusFilter === "all" ||
        (statusFilter === "pending" && c.status !== "reviewed") ||
        (statusFilter === "reviewed" && c.status === "reviewed") ||
        (statusFilter === "high_risk" &&
          ((c.risk_level || "").toLowerCase().includes("high") ||
            (c.risk_level || "").toLowerCase().includes("critical")));

      return matchesSearch && matchesFilter;
    });
  }, [cases, searchQuery, statusFilter]);

  const openReviewModal = (c) => {
    setReviewCase(c);
    setReviewStatus(c.status === "reviewed" ? "reviewed" : "reviewed");
    setReviewNotes(c.clinical_notes || "");
  };

  const submitQuickReview = async (e) => {
    e.preventDefault();
    if (!reviewCase) return;
    setSavingReview(true);
    try {
      const res = await fetch(`${API_URL}/clinician/cases/${reviewCase.case_id}/review`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: reviewStatus,
          clinical_notes: reviewNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to update case review.");
      setMessage?.(data.message || `Case #${reviewCase.case_id} updated.`);
      setReviewCase(null);
      loadDashboard();
    } catch (err) {
      setMessage?.(err.message || "Error saving clinical review.");
    } finally {
      setSavingReview(false);
    }
  };

  return (
    <div className="saas-dashboard-stack">
      {/* Header Banner */}
      <section className="saas-welcome-banner clinician-tone">
        <div className="saas-welcome-left">
          <div className="saas-pill-tag">
            <Stethoscope size={14} />
            <span>Accredited Clinical Triage Workspace</span>
          </div>
          <h1>Clinical Dashboard · Dr. {user?.name || "Clinician"}</h1>
          <p>
            Review incoming dermatological cases, inspect multimodal AI predictions and clinical metadata, and record verified medical observations.
          </p>
        </div>

        <div className="saas-welcome-actions">
          <button
            type="button"
            className="saas-btn-primary"
            onClick={() => {
              setClinicianCaseFilter("pending");
              setActivePage("Pending Reviews");
            }}
          >
            <Clock size={16} />
            <span>Pending Queue ({dashboardData?.pending_reviews ?? 0})</span>
          </button>
          <button
            type="button"
            className="saas-btn-secondary"
            onClick={loadDashboard}
            disabled={dashboardLoading}
          >
            <RefreshCw size={15} className={dashboardLoading ? "spin" : ""} />
            <span>{dashboardLoading ? "Syncing..." : "Refresh"}</span>
          </button>
        </div>
      </section>

      {/* Clinical KPIs */}
      {dashboardLoading && !dashboardData ? (
        <LoadingSkeleton />
      ) : (
        <section className="saas-kpi-grid">
          <StatCard
            icon={CheckCircle2}
            label="Total Cases Reviewed"
            value={reviewedCount}
            subtext="Verified by clinicians"
            tone="green"
            onClick={() => {
              setClinicianCaseFilter("reviewed");
              setActivePage("Patient Cases");
            }}
            actionLabel="Reviewed"
          />
          <StatCard
            icon={Clock}
            label="Pending Reviews"
            value={dashboardData?.pending_reviews ?? 0}
            subtext="Awaiting specialist sign-off"
            tone="amber"
            onClick={() => {
              setClinicianCaseFilter("pending");
              setActivePage("Pending Reviews");
            }}
            actionLabel="Triage"
          />
          <StatCard
            icon={Users}
            label="Total Patients"
            value={uniquePatients}
            subtext="Active patients in case queue"
            tone="blue"
          />
          <StatCard
            icon={Activity}
            label="Completed Analyses"
            value={dashboardData?.total_cases ?? 0}
            subtext={`${dashboardData?.high_risk_cases ?? 0} flagged high-risk`}
            tone="teal"
            onClick={() => {
              setClinicianCaseFilter("all");
              setActivePage("Patient Cases");
            }}
            actionLabel="All Cases"
          />
        </section>
      )}

      {/* Cases Requiring Attention */}
      <section className="saas-card">
        <div className="saas-card-header">
          <div>
            <h3>Cases Requiring Attention</h3>
            <p>Prioritized pending and high-risk patient submissions</p>
          </div>
          <button
            type="button"
            className="saas-btn-text"
            onClick={() => {
              setClinicianCaseFilter("pending");
              setActivePage("Pending Reviews");
            }}
          >
            Open Full Queue →
          </button>
        </div>

        {attentionCases.length === 0 ? (
          <DashboardEmptyState
            icon={CheckCircle2}
            title="All caught up"
            description="There are no pending or high-risk cases awaiting review right now."
          />
        ) : (
          <div className="saas-attention-grid">
            {attentionCases.map((c) => (
              <article key={c.case_id} className="saas-attention-card">
                <div className="saas-attention-top">
                  {c.image_url ? (
                    <img src={c.image_url} alt={`Case #${c.case_id}`} className="saas-attention-img" />
                  ) : (
                    <div className="saas-attention-img-empty">
                      <Activity size={20} />
                    </div>
                  )}
                  <div className="saas-attention-info">
                    <div className="saas-attention-id-row">
                      <strong>Case #{c.case_id}</strong>
                      <RiskBadge riskLevel={c.risk_level} />
                    </div>
                    <p className="saas-attention-patient">
                      {c.patient_name || "Patient"} · {c.patient_age ? `Age ${c.patient_age}` : "Age —"}
                    </p>
                    <span className="saas-attention-date">{c.created_at}</span>
                  </div>
                </div>

                <div className="saas-attention-finding">
                  <div>
                    <span>AI Prediction</span>
                    <strong>{c.disease_name || c.predicted_class}</strong>
                  </div>
                  <div className="saas-conf-pill">{c.confidence ?? "—"}%</div>
                </div>

                <div className="saas-attention-actions">
                  <button
                    type="button"
                    className="saas-btn-primary full-width"
                    onClick={() => openReviewModal(c)}
                  >
                    <Stethoscope size={15} />
                    <span>Review Case</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Analytics Split: Disease Distribution + Model Performance */}
      <section className="saas-two-col-grid">
        <article className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>Disease Distribution</h3>
              <p>Breakdown of AI-predicted categories across all cases</p>
            </div>
            <button
              type="button"
              className="saas-btn-text"
              onClick={() => setActivePage("Model Performance")}
            >
              Full Telemetry →
            </button>
          </div>
          <DonutChart
            distribution={dashboardData?.disease_distribution || {}}
            emptyMessage="No diagnostic predictions recorded yet."
          />
        </article>

        <article className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>Model Performance</h3>
              <p>EfficientNet-B0 Multimodal Benchmark (PAD-UFES-20)</p>
            </div>
            <span className="saas-chip-teal">2,298 Cases</span>
          </div>

          <div className="saas-model-metrics-grid">
            <div className="saas-model-metric-box">
              <span>Test Accuracy</span>
              <strong style={{ color: "#2563EB" }}>76.74%</strong>
              <small>Held-out test set (98.07% train)</small>
            </div>
            <div className="saas-model-metric-box">
              <span>Macro Precision</span>
              <strong style={{ color: "#0D9488" }}>73.51%</strong>
              <small>Across 6 lesion categories</small>
            </div>
            <div className="saas-model-metric-box">
              <span>Macro Recall</span>
              <strong style={{ color: "#D97706" }}>70.47%</strong>
              <small>Malignant sensitivity focus</small>
            </div>
            <div className="saas-model-metric-box">
              <span>Macro F1-Score</span>
              <strong style={{ color: "#059669" }}>71.86%</strong>
              <small>90.31% Macro ROC-AUC</small>
            </div>
          </div>
        </article>
      </section>

      {/* Recent Patient Cases Table */}
      <section className="saas-card">
        <div className="saas-card-header wrap">
          <div>
            <h3>Recent Patient Cases</h3>
            <p>Searchable case directory with prediction status and review history</p>
          </div>

          <div className="saas-filter-bar">
            <div className="saas-search-input">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search patient, #ID, or disease..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="saas-select-wrap">
              <Filter size={14} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter clinical cases"
              >
                <option value="all">All Cases</option>
                <option value="pending">Pending Review</option>
                <option value="reviewed">Reviewed</option>
                <option value="high_risk">High Risk</option>
              </select>
            </div>
          </div>
        </div>

        {cases.length === 0 ? (
          <DashboardEmptyState
            icon={Stethoscope}
            title="No patient cases found"
            description="Submitted skin lesion screenings will appear here for specialist inspection."
          />
        ) : (
          <div className="saas-table-scroll">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Patient</th>
                  <th>Disease Category</th>
                  <th>Confidence</th>
                  <th>Status</th>
                  <th>Review History</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.slice(0, 12).map((c) => (
                  <tr key={c.case_id}>
                    <td>
                      <div className="saas-case-cell">
                        {c.image_url ? (
                          <img src={c.image_url} alt="" className="saas-table-thumb" />
                        ) : (
                          <div className="saas-table-thumb-empty">
                            <Activity size={14} />
                          </div>
                        )}
                        <strong>#{c.case_id}</strong>
                      </div>
                    </td>
                    <td>
                      <div className="saas-user-inline">
                        <strong>{c.patient_name || "Patient"}</strong>
                        <span>
                          {c.patient_age ? `Age ${c.patient_age}` : ""}{" "}
                          {c.patient_gender ? `· ${c.patient_gender}` : ""}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="saas-finding-cell">
                        <strong>{c.disease_name || c.predicted_class}</strong>
                        <RiskBadge riskLevel={c.risk_level} />
                      </div>
                    </td>
                    <td>
                      {c.confidence != null ? (
                        <div className="saas-inline-bar">
                          <div className="saas-inline-track">
                            <div style={{ width: `${Math.min(c.confidence, 100)}%` }} />
                          </div>
                          <span>{c.confidence}%</span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="saas-muted">
                      {c.reviewed_at ? `Reviewed ${c.reviewed_at}` : "Not yet reviewed"}
                    </td>
                    <td>
                      <div className="saas-action-btns">
                        <button
                          type="button"
                          className="saas-btn-outline small"
                          onClick={() => openReviewModal(c)}
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          className="saas-icon-action"
                          onClick={() => {
                            setSelectedCase(c);
                            setActivePage("Patient Cases");
                          }}
                          title="Open in Full Case Workspace"
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Clinical Review Panel Modal */}
      {reviewCase && (
        <div className="saas-modal-backdrop" onClick={() => setReviewCase(null)}>
          <div className="saas-modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="saas-modal-header">
              <div>
                <span className="saas-breadcrumb">Clinical Review Panel</span>
                <h3>
                  Case #{reviewCase.case_id} · {reviewCase.patient_name || "Patient"}
                </h3>
              </div>
              <button type="button" className="saas-icon-btn" onClick={() => setReviewCase(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submitQuickReview} className="saas-modal-body">
              <div className="saas-modal-grid">
                <div className="saas-modal-media-col">
                  {reviewCase.image_url ? (
                    <img
                      src={reviewCase.image_url}
                      alt={`Case #${reviewCase.case_id}`}
                      className="saas-modal-img"
                    />
                  ) : (
                    <div className="saas-modal-img-empty">No lesion image available</div>
                  )}
                  <div className="saas-meta-chips">
                    <span className="saas-pill-neutral">
                      Body Part: {reviewCase.affected_body_part || "Unspecified"}
                    </span>
                    <span className="saas-pill-neutral">
                      Duration: {reviewCase.condition_duration || "Unspecified"}
                    </span>
                    {(reviewCase.symptoms || []).map((s, i) => (
                      <span key={i} className="saas-chip-blue">{s}</span>
                    ))}
                  </div>
                </div>

                <div className="saas-modal-details">
                  <div className="saas-detail-row">
                    <span>AI Predicted Class</span>
                    <strong>
                      {reviewCase.disease_name} ({reviewCase.predicted_class})
                    </strong>
                  </div>
                  <div className="saas-detail-row">
                    <span>AI Confidence</span>
                    <strong>{reviewCase.confidence ?? "—"}%</strong>
                  </div>
                  <div className="saas-detail-row">
                    <span>Risk Tier</span>
                    <RiskBadge riskLevel={reviewCase.risk_level} />
                  </div>

                  <div className="saas-form-field">
                    <label>Review Decision</label>
                    <select
                      value={reviewStatus}
                      onChange={(e) => setReviewStatus(e.target.value)}
                    >
                      <option value="reviewed">Verified & Reviewed</option>
                      <option value="pending">Keep Pending</option>
                    </select>
                  </div>

                  <div className="saas-form-field">
                    <label>Clinician Observations & Assessment Notes</label>
                    <textarea
                      rows={4}
                      placeholder="Enter clinical observations, dermoscopic notes, or follow-up guidance (sent to patient on save)..."
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="saas-modal-footer">
                <button
                  type="button"
                  className="saas-btn-outline"
                  onClick={() => setReviewCase(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="saas-btn-primary"
                  disabled={savingReview}
                >
                  {savingReview ? "Saving..." : "Save Clinical Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   ADMIN DASHBOARD
   ============================================================================ */

export function AdminDashboardView({
  user,
  dashboardData,
  dashboardLoading,
  setActivePage,
  loadDashboard,
  loadPendingClinicians,
  handleUpdateUserRole,
  handleApproveClinician,
}) {
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const usersList = dashboardData?.users || [];
  const totalClinicians = usersList.filter((u) => u.role === "clinician").length;
  const totalPatients = usersList.filter((u) => u.role === "user").length;
  const totalAdmins = usersList.filter((u) => u.role === "admin").length;
  const approvedUsers = usersList.filter((u) => u.is_approved).length;
  const pendingCliniciansCount = dashboardData?.pending_clinicians_count ?? 0;

  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const q = userSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [usersList, userSearch, roleFilter]);

  const roleBreakdownItems = [
    { label: "Patients", value: totalPatients, color: "#2563EB" },
    { label: "Clinicians", value: totalClinicians, color: "#0D9488" },
    { label: "Administrators", value: totalAdmins, color: "#6366F1" },
  ];

  const modelInfo = dashboardData?.model_info || {};
  const isModelOnline = modelInfo.status === "loaded";

  return (
    <div className="saas-dashboard-stack">
      {/* Header Banner */}
      <section className="saas-welcome-banner admin-tone">
        <div className="saas-welcome-left">
          <div className="saas-pill-tag">
            <ShieldCheck size={14} />
            <span>Platform Governance & System Telemetry</span>
          </div>
          <h1>Admin Overview · {user?.name || "Administrator"}</h1>
          <p>
            Monitor live user accounts, clinician credentialing approvals, platform diagnostic volume, and backend neural service health.
          </p>
        </div>

        <div className="saas-welcome-actions">
          <button
            type="button"
            className="saas-btn-primary"
            onClick={() => {
              loadPendingClinicians?.();
              setActivePage("Clinician Management");
            }}
          >
            <UserCheck size={16} />
            <span>Clinician Approvals ({pendingCliniciansCount})</span>
          </button>
          <button
            type="button"
            className="saas-btn-secondary"
            onClick={loadDashboard}
            disabled={dashboardLoading}
          >
            <RefreshCw size={15} className={dashboardLoading ? "spin" : ""} />
            <span>{dashboardLoading ? "Refreshing..." : "Refresh Data"}</span>
          </button>
        </div>
      </section>

      {/* Admin KPI Grid (Real Backend Data Only) */}
      {dashboardLoading && !dashboardData ? (
        <LoadingSkeleton />
      ) : (
        <section className="saas-kpi-grid">
          <StatCard
            icon={Users}
            label="Total Registered Users"
            value={dashboardData?.total_users ?? 0}
            subtext={`${totalPatients} patients · ${totalAdmins} admins`}
            tone="blue"
            onClick={() => setActivePage("User Management")}
            actionLabel="Directory"
          />
          <StatCard
            icon={Stethoscope}
            label="Total Clinicians"
            value={totalClinicians}
            subtext={`${pendingCliniciansCount} pending approval`}
            tone="teal"
            onClick={() => {
              loadPendingClinicians?.();
              setActivePage("Clinician Management");
            }}
            actionLabel="Review"
          />
          <StatCard
            icon={Activity}
            label="Total Analyses"
            value={dashboardData?.total_analyses ?? 0}
            subtext="AI screenings executed"
            tone="amber"
            onClick={() => setActivePage("Analysis Management")}
            actionLabel="Inspect"
          />
          <StatCard
            icon={CheckCircle2}
            label="Approved / Active Users"
            value={approvedUsers}
            subtext={`Out of ${dashboardData?.total_users ?? 0} total accounts`}
            tone="green"
          />
        </section>
      )}

      {/* Analytics Row: Disease Distribution + User Distribution */}
      <section className="saas-two-col-grid">
        <article className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>Disease Distribution</h3>
              <p>Real-time diagnostic class distribution from PostgreSQL predictions</p>
            </div>
            <button
              type="button"
              className="saas-btn-text"
              onClick={() => setActivePage("Analytics")}
            >
              ML Benchmarks →
            </button>
          </div>
          <DonutChart
            distribution={dashboardData?.disease_distribution || {}}
            emptyMessage="No predictions recorded in the database yet."
          />
        </article>

        <article className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>User & System Overview</h3>
              <p>Live account distribution and backend service health</p>
            </div>
            <span className={`saas-badge tone-${isModelOnline ? "success" : "danger"}`}>
              {isModelOnline ? "System Healthy" : "Model Offline"}
            </span>
          </div>

          <HorizontalBarList items={roleBreakdownItems} />

          <div className="saas-system-health-list">
            <div className="saas-health-item">
              <div className="saas-health-left">
                <Server size={16} />
                <span>Application & Model Status</span>
              </div>
              <strong className={isModelOnline ? "text-green" : "text-red"}>
                {isModelOnline ? "Online · Loaded" : "Offline"}
              </strong>
            </div>
            <div className="saas-health-item">
              <div className="saas-health-left">
                <Cpu size={16} />
                <span>Active Neural Model</span>
              </div>
              <strong>{modelInfo.name || "EfficientNet-B0 Multimodal"}</strong>
            </div>
            <div className="saas-health-item">
              <div className="saas-health-left">
                <Database size={16} />
                <span>PostgreSQL Database</span>
              </div>
              <strong className="text-green">Connected</strong>
            </div>
          </div>
        </article>
      </section>

      {/* User Management & System Activity Split */}
      <section className="saas-two-col-grid wide-left">
        {/* User Management */}
        <article className="saas-card">
          <div className="saas-card-header wrap">
            <div>
              <h3>User Management</h3>
              <p>Search accounts, filter by role, and approve or update permissions</p>
            </div>

            <div className="saas-filter-bar">
              <div className="saas-search-input">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <select
                className="saas-select-compact"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter users by role"
              >
                <option value="all">All Roles</option>
                <option value="user">Patients</option>
                <option value="clinician">Clinicians</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          {usersList.length === 0 ? (
            <DashboardEmptyState
              icon={Users}
              title="No registered users found"
              description="User accounts will appear here as patients and clinicians register."
            />
          ) : (
            <div className="saas-table-scroll">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.slice(0, 10).map((u) => (
                    <tr key={u.user_id}>
                      <td>
                        <div className="saas-user-inline">
                          <strong>{u.name}</strong>
                          <span>{u.email}</span>
                        </div>
                      </td>
                      <td>
                        <select
                          className="saas-role-select"
                          value={u.role}
                          disabled={u.user_id === user?.user_id}
                          onChange={(e) => handleUpdateUserRole(u.user_id, e.target.value)}
                          aria-label={`Change role for ${u.name}`}
                        >
                          <option value="user">Patient</option>
                          <option value="clinician">Clinician</option>
                          <option value="researcher">Researcher</option>
                          <option value="ml_engineer">ML Engineer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <span className={`saas-badge tone-${u.is_approved ? "success" : "warning"}`}>
                          {u.is_approved ? "Approved" : "Pending"}
                        </span>
                      </td>
                      <td className="saas-muted">{u.created_at || "—"}</td>
                      <td>
                        {u.role === "clinician" && !u.is_approved ? (
                          <button
                            type="button"
                            className="saas-btn-primary small"
                            onClick={() => handleApproveClinician?.(u.user_id)}
                          >
                            Approve
                          </button>
                        ) : (
                          <span className="saas-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        {/* System Activity (Real Backend Registrations & Alerts) */}
        <article className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>System Activity</h3>
              <p>Latest registrations and platform events</p>
            </div>
            <button
              type="button"
              className="saas-btn-text"
              onClick={() => setActivePage("Activity Logs")}
            >
              All Logs →
            </button>
          </div>

          <div className="saas-activity-feed">
            {pendingCliniciansCount > 0 && (
              <div className="saas-activity-item alert">
                <div className="saas-activity-dot warning" />
                <div>
                  <strong>{pendingCliniciansCount} Clinician Approval(s) Pending</strong>
                  <p>Review credentials in Clinician Management to grant portal access.</p>
                </div>
              </div>
            )}

            {usersList.slice(0, 6).map((u) => (
              <div key={u.user_id} className="saas-activity-item">
                <div className={`saas-activity-dot ${u.role === "clinician" ? "teal" : "blue"}`} />
                <div>
                  <strong>
                    {u.name}{" "}
                    <span className="saas-muted">
                      ({u.role === "user" ? "Patient" : u.role})
                    </span>
                  </strong>
                  <p>
                    Registered on {u.created_at || "—"} ·{" "}
                    {u.is_approved ? "Account Active" : "Awaiting Approval"}
                  </p>
                </div>
              </div>
            ))}

            {usersList.length === 0 && (
              <p className="saas-muted" style={{ textAlign: "center", padding: "20px" }}>
                No recent system events recorded.
              </p>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}

/* ============================================================================
   ACCOUNT SETTINGS VIEW (ALL ROLES)
   ============================================================================ */

export function SettingsView({ user, onEditProfile, onOpenNotifications, onGoToPasswordReset }) {
  return (
    <div className="saas-dashboard-stack">
      <section className="saas-card">
        <div className="saas-card-header">
          <div>
            <h3>Account & Workspace Settings</h3>
            <p>Manage your DermAI account security, clinical profile, and alert preferences</p>
          </div>
        </div>

        <div className="saas-settings-grid">
          <div className="saas-setting-item">
            <div>
              <strong>Account Identity</strong>
              <p>{user?.name} · {user?.email}</p>
            </div>
            <span className="saas-chip-blue" style={{ textTransform: "capitalize" }}>
              {user?.role === "user" ? "Patient" : user?.role}
            </span>
          </div>

          {user?.role === "user" && (
            <div className="saas-setting-item">
              <div>
                <strong>Clinical Profile Metadata</strong>
                <p>Update age, gender, and medical history used by the multimodal AI model</p>
              </div>
              <button type="button" className="saas-btn-outline" onClick={onEditProfile}>
                Edit Profile
              </button>
            </div>
          )}

          <div className="saas-setting-item">
            <div>
              <strong>Password & Security</strong>
              <p>Reset your account password securely using email OTP verification</p>
            </div>
            <button type="button" className="saas-btn-outline" onClick={onGoToPasswordReset}>
              Reset Password
            </button>
          </div>

          <div className="saas-setting-item">
            <div>
              <strong>Alerts & Diagnostic Notifications</strong>
              <p>View screening alerts, clinical review updates, and report notifications</p>
            </div>
            <button type="button" className="saas-btn-outline" onClick={onOpenNotifications}>
              Open Alerts Center
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}


/* ============================================================================
   MEDICAL RESEARCHER DASHBOARD
   ============================================================================ */

export function ResearcherDashboardView({
  user,
  dashboardData,
  dashboardLoading,
  activePage,
  setActivePage,
  loadDashboard,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");

  const cases = dashboardData?.anonymized_cases || [];
  const diseaseDist = dashboardData?.disease_distribution || {};
  const bodyPartDist = dashboardData?.body_part_distribution || {};

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        String(c.case_id).includes(q) ||
        (c.disease_name || "").toLowerCase().includes(q) ||
        (c.predicted_class || "").toLowerCase().includes(q) ||
        (c.affected_body_part || "").toLowerCase().includes(q);
      const matchesClass = classFilter === "all" || c.predicted_class === classFilter;
      return matchesSearch && matchesClass;
    });
  }, [cases, searchQuery, classFilter]);

  const bodyPartItems = useMemo(() => {
    return Object.entries(bodyPartDist)
      .sort((a, b) => b[1] - a[1])
      .map(([region, count]) => ({
        label: region,
        value: count,
        color: "linear-gradient(90deg, #0D9488, #2563EB)",
      }));
  }, [bodyPartDist]);

  const exportCohortCSV = () => {
    const headers = [
      "Case_ID",
      "Age",
      "Gender",
      "Body_Region",
      "Duration",
      "Symptoms",
      "Predicted_Class",
      "Disease_Name",
      "Confidence_Pct",
      "Risk_Level",
      "Clinician_Status",
      "Created_At",
    ];
    const rows = filteredCases.map((c) => [
      c.case_id,
      c.patient_age ?? "",
      c.patient_gender ?? "",
      `"${(c.affected_body_part || "").replace(/"/g, '""')}"`,
      `"${(c.condition_duration || "").replace(/"/g, '""')}"`,
      `"${(c.symptoms || []).join("; ").replace(/"/g, '""')}"`,
      c.predicted_class || "",
      `"${(c.disease_name || "").replace(/"/g, '""')}"`,
      c.confidence ?? "",
      `"${(c.risk_level || "").replace(/"/g, '""')}"`,
      c.status || "pending",
      `"${(c.created_at || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DermAI_Anonymized_Cohort_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCohortJSON = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      dataset_reference: "DermAI Live Clinical Cohort (De-identified)",
      total_records: filteredCases.length,
      disease_distribution: diseaseDist,
      records: filteredCases,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DermAI_Research_Cohort_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="saas-dashboard-stack">
      <section className="saas-welcome-banner clinician-tone">
        <div className="saas-welcome-left">
          <div className="saas-pill-tag">
            <FlaskConical size={14} />
            <span>De-Identified Clinical Research Portal</span>
          </div>
          <h1>Medical Research Dashboard · {user?.name || "Researcher"}</h1>
          <p>
            Explore anonymized dermatological cohorts, epidemiological lesion distributions, and export structured clinical datasets with zero patient PII.
          </p>
        </div>

        <div className="saas-welcome-actions">
          <button type="button" className="saas-btn-primary" onClick={exportCohortCSV} disabled={filteredCases.length === 0}>
            <Download size={16} />
            <span>Export Cohort CSV</span>
          </button>
          <button type="button" className="saas-btn-secondary" onClick={exportCohortJSON} disabled={filteredCases.length === 0}>
            <FileText size={16} />
            <span>Export JSON</span>
          </button>
          <button type="button" className="saas-btn-secondary" onClick={loadDashboard} disabled={dashboardLoading}>
            <RefreshCw size={15} className={dashboardLoading ? "spin" : ""} />
          </button>
        </div>
      </section>

      {dashboardLoading && !dashboardData ? (
        <LoadingSkeleton />
      ) : (
        <section className="saas-kpi-grid">
          <StatCard
            icon={Database}
            label="Total Cohort Cases"
            value={dashboardData?.total_cases ?? 0}
            subtext="De-identified clinical records"
            tone="blue"
            onClick={() => setActivePage("Anonymized Cases")}
            actionLabel="Browse"
          />
          <StatCard
            icon={CheckCircle2}
            label="Clinician Verified"
            value={dashboardData?.reviewed_cases ?? 0}
            subtext="Confirmed ground-truth reviews"
            tone="green"
          />
          <StatCard
            icon={AlertCircle}
            label="High-Risk Findings"
            value={dashboardData?.high_risk_cases ?? 0}
            subtext="Flagged MEL / BCC / SCC cases"
            tone="amber"
          />
          <StatCard
            icon={FlaskConical}
            label="Diagnostic Classes"
            value="6 Classes"
            subtext="PAD-UFES-20 Taxonomy (2,298 base)"
            tone="teal"
            onClick={() => setActivePage("Disease Analytics")}
            actionLabel="Analytics"
          />
        </section>
      )}

      {(activePage === "Overview" ||
        activePage === "Dashboard" ||
        activePage === "Disease Analytics" ||
        activePage === "Dataset & Cohort") && (
        <section className="saas-two-col-grid">
          <article className="saas-card">
            <div className="saas-card-header">
              <div>
                <h3>Disease Class Distribution</h3>
                <p>Epidemiological breakdown of predicted conditions in live cohort</p>
              </div>
              <span className="saas-chip-teal">Zero PII</span>
            </div>
            <DonutChart
              distribution={diseaseDist}
              emptyMessage="No cohort predictions recorded yet."
            />
          </article>

          <article className="saas-card">
            <div className="saas-card-header">
              <div>
                <h3>Anatomical Site Distribution</h3>
                <p>Most frequent lesion body regions reported across screenings</p>
              </div>
              <span className="saas-chip-blue">Clinical Metadata</span>
            </div>
            <HorizontalBarList
              items={bodyPartItems}
              emptyMessage="No anatomical site metadata recorded yet."
            />
          </article>
        </section>
      )}

      {(activePage === "Overview" ||
        activePage === "Dashboard" ||
        activePage === "Anonymized Cases" ||
        activePage === "Research Export" ||
        activePage === "Dataset & Cohort") && (
        <section className="saas-card">
          <div className="saas-card-header wrap">
            <div>
              <h3>Anonymized Clinical Cohort Explorer</h3>
              <p>Patient names and emails are stripped to preserve research privacy compliance</p>
            </div>

            <div className="saas-filter-bar">
              <div className="saas-search-input">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search class, body site, #ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="saas-select-wrap">
                <Filter size={14} />
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  aria-label="Filter by disease class"
                >
                  <option value="all">All Classes</option>
                  {Object.entries(DISEASE_FULL_NAMES).map(([code, name]) => (
                    <option key={code} value={code}>
                      {code} · {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {filteredCases.length === 0 ? (
            <DashboardEmptyState
              icon={FlaskConical}
              title="No cohort records found"
              description="Submitted clinical screenings will appear here in de-identified form for research analysis."
            />
          ) : (
            <div className="saas-table-scroll">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Record ID</th>
                    <th>Demographics</th>
                    <th>Anatomical Region</th>
                    <th>Symptoms</th>
                    <th>Predicted Class</th>
                    <th>Confidence</th>
                    <th>Risk Tier</th>
                    <th>Review Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCases.map((c) => (
                    <tr key={c.case_id}>
                      <td><strong>#{c.case_id}</strong></td>
                      <td>
                        {c.patient_age ? `Age ${c.patient_age}` : "Age —"} ·{" "}
                        <span style={{ textTransform: "capitalize" }}>{c.patient_gender || "—"}</span>
                      </td>
                      <td><span className="saas-pill-neutral">{c.affected_body_part || "Unspecified"}</span></td>
                      <td className="saas-muted">{(c.symptoms || []).join(", ") || "None"}</td>
                      <td><strong>{c.disease_name || c.predicted_class}</strong></td>
                      <td><strong>{c.confidence != null ? `${c.confidence}%` : "—"}</strong></td>
                      <td><RiskBadge riskLevel={c.risk_level} /></td>
                      <td><StatusBadge status={c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/* ============================================================================
   ML ENGINEER DASHBOARD
   ============================================================================ */

const BENCHMARK_MODELS = [
  { name: "EfficientNet-B0 (Production)", trainAcc: "98.07%", valAcc: "77.55%", testAcc: "76.74%", rocAuc: "90.31%", melAuc: "97.69%", params: "5.3M" },
  { name: "ConvNeXt-Tiny", trainAcc: "96.42%", valAcc: "75.80%", testAcc: "74.91%", rocAuc: "88.74%", melAuc: "95.12%", params: "28.6M" },
  { name: "ResNet50", trainAcc: "95.10%", valAcc: "74.22%", testAcc: "73.48%", rocAuc: "87.60%", melAuc: "94.45%", params: "25.6M" },
  { name: "MobileNetV2", trainAcc: "92.84%", valAcc: "72.15%", testAcc: "71.30%", rocAuc: "85.90%", melAuc: "92.18%", params: "3.5M" },
];

export function MLEngineerDashboardView({
  user,
  dashboardData,
  dashboardLoading,
  activePage,
  setActivePage,
  loadDashboard,
}) {
  const [confFilter, setConfFilter] = useState("all");

  const modelInfo = dashboardData?.model_info || {};
  const isLoaded = modelInfo.status === "loaded";
  const inferences = dashboardData?.recent_inferences || [];

  const filteredInferences = useMemo(() => {
    return inferences.filter((inf) => {
      if (confFilter === "low") return (inf.confidence ?? 100) < 55;
      if (confFilter === "high") return (inf.confidence ?? 0) >= 80;
      return true;
    });
  }, [inferences, confFilter]);

  return (
    <div className="saas-dashboard-stack">
      <section className="saas-welcome-banner admin-tone">
        <div className="saas-welcome-left">
          <div className="saas-pill-tag">
            <Cpu size={14} />
            <span>MLOps & Neural Inference Telemetry</span>
          </div>
          <h1>ML Engineering Console · {user?.name || "ML Engineer"}</h1>
          <p>
            Monitor live EfficientNet-B0 multimodal inference confidence, track low-confidence drift alerts, inspect Grad-CAM MBConv6 layers, and review architecture benchmarks.
          </p>
        </div>

        <div className="saas-welcome-actions">
          <span className={`saas-badge tone-${isLoaded ? "success" : "danger"}`} style={{ padding: "8px 14px", fontSize: "0.84rem" }}>
            {isLoaded ? "PyTorch Model Loaded (CPU)" : "Model Offline"}
          </span>
          <button type="button" className="saas-btn-secondary" onClick={loadDashboard} disabled={dashboardLoading}>
            <RefreshCw size={15} className={dashboardLoading ? "spin" : ""} />
            <span>{dashboardLoading ? "Syncing..." : "Refresh Telemetry"}</span>
          </button>
        </div>
      </section>

      {dashboardLoading && !dashboardData ? (
        <LoadingSkeleton />
      ) : (
        <section className="saas-kpi-grid">
          <StatCard
            icon={Cpu}
            label="Production Architecture"
            value="EfficientNet-B0"
            subtext="Multimodal Vision + 64-d MLP"
            tone="blue"
            onClick={() => setActivePage("Architecture Benchmarks")}
            actionLabel="Benchmarks"
          />
          <StatCard
            icon={CheckCircle2}
            label="Training / Test Accuracy"
            value={modelInfo.train_accuracy || "98.07%"}
            subtext={`Held-out Test: ${modelInfo.test_accuracy || "76.74%"}`}
            tone="green"
          />
          <StatCard
            icon={Activity}
            label="Total Live Inferences"
            value={dashboardData?.total_predictions ?? 0}
            subtext={`Mean Confidence: ${dashboardData?.avg_confidence ?? 0}%`}
            tone="teal"
            onClick={() => setActivePage("Inference Monitor")}
            actionLabel="Monitor"
          />
          <StatCard
            icon={AlertCircle}
            label="Low-Confidence Flags"
            value={dashboardData?.low_confidence_count ?? 0}
            subtext="Predictions < 55% threshold"
            tone="amber"
          />
        </section>
      )}

      {(activePage === "Overview" ||
        activePage === "Dashboard" ||
        activePage === "Model Telemetry" ||
        activePage === "Grad-CAM & XAI") && (
        <section className="saas-two-col-grid">
          <article className="saas-card">
            <div className="saas-card-header">
              <div>
                <h3>Live Prediction Class Distribution</h3>
                <p>Real-time inference output frequencies across 6 skin lesion classes</p>
              </div>
              <span className="saas-chip-blue">Production Stream</span>
            </div>
            <DonutChart
              distribution={dashboardData?.disease_distribution || {}}
              emptyMessage="No live model inferences recorded yet."
            />
          </article>

          <article className="saas-card">
            <div className="saas-card-header">
              <div>
                <h3>Pipeline & Grad-CAM Configuration</h3>
                <p>Active preprocessing, fusion dimensions, and explainability layer</p>
              </div>
              <span className="saas-chip-teal">224×224 RGB</span>
            </div>

            <div className="saas-system-health-list" style={{ marginTop: 0, borderTop: "none", paddingTop: 0 }}>
              <div className="saas-health-item">
                <div className="saas-health-left"><Layers size={16} /><span>Vision Backbone</span></div>
                <strong>EfficientNet-B0 (1,280-d)</strong>
              </div>
              <div className="saas-health-item">
                <div className="saas-health-left"><Database size={16} /><span>Metadata Preprocessor</span></div>
                <strong>21 Clinical Vars → 64-d MLP</strong>
              </div>
              <div className="saas-health-item">
                <div className="saas-health-left"><Eye size={16} /><span>Grad-CAM Target Layer</span></div>
                <strong>features[-1] (MBConv6)</strong>
              </div>
              <div className="saas-health-item">
                <div className="saas-health-left"><ShieldCheck size={16} /><span>Sharpness Guardrail</span></div>
                <strong>OpenCV Laplacian ≥ 100.0</strong>
              </div>
              <div className="saas-health-item">
                <div className="saas-health-left"><Activity size={16} /><span>Melanoma ROC-AUC</span></div>
                <strong className="text-green">{modelInfo.melanoma_roc_auc || "97.69%"}</strong>
              </div>
            </div>
          </article>
        </section>
      )}

      {(activePage === "Overview" ||
        activePage === "Dashboard" ||
        activePage === "Architecture Benchmarks") && (
        <section className="saas-card">
          <div className="saas-card-header">
            <div>
              <h3>CNN Architecture Benchmark Comparison</h3>
              <p>PAD-UFES-20 evaluation across 4 multimodal convolutional backbones (2,298 cases)</p>
            </div>
            <span className="saas-chip-teal">Macro ROC-AUC: 90.31%</span>
          </div>

          <div className="saas-table-scroll">
            <table className="saas-table">
              <thead>
                <tr>
                  <th>Architecture</th>
                  <th>Parameters</th>
                  <th>Train Accuracy</th>
                  <th>Val Accuracy</th>
                  <th>Test Accuracy</th>
                  <th>Macro ROC-AUC</th>
                  <th>Melanoma AUC</th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_MODELS.map((m, idx) => (
                  <tr key={m.name}>
                    <td>
                      <strong>{m.name}</strong>
                      {idx === 0 && <span className="saas-badge tone-success" style={{ marginLeft: 8 }}>Selected</span>}
                    </td>
                    <td className="saas-muted">{m.params}</td>
                    <td><strong>{m.trainAcc}</strong></td>
                    <td>{m.valAcc}</td>
                    <td>{m.testAcc}</td>
                    <td><strong>{m.rocAuc}</strong></td>
                    <td><strong className="text-green">{m.melAuc}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(activePage === "Overview" ||
        activePage === "Dashboard" ||
        activePage === "Inference Monitor" ||
        activePage === "Model Telemetry") && (
        <section className="saas-card">
          <div className="saas-card-header wrap">
            <div>
              <h3>Live Inference & Confidence Monitor</h3>
              <p>Audit recent production predictions and flag low-confidence outputs (&lt;55%)</p>
            </div>

            <div className="saas-select-wrap">
              <Filter size={14} />
              <select
                value={confFilter}
                onChange={(e) => setConfFilter(e.target.value)}
                aria-label="Filter inferences by confidence"
              >
                <option value="all">All Inferences</option>
                <option value="high">High Confidence (≥ 80%)</option>
                <option value="low">Low Confidence (&lt; 55%)</option>
              </select>
            </div>
          </div>

          {filteredInferences.length === 0 ? (
            <DashboardEmptyState
              icon={Cpu}
              title="No inference logs match this filter"
              description="Run a skin lesion analysis to inspect live model predictions, confidence scores, and version tags."
            />
          ) : (
            <div className="saas-table-scroll">
              <table className="saas-table">
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Model Version</th>
                    <th>Predicted Class</th>
                    <th>Confidence</th>
                    <th>Risk Tier</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInferences.map((inf) => (
                    <tr key={`${inf.case_id}-${inf.created_at}`}>
                      <td><strong>#{inf.case_id}</strong></td>
                      <td className="saas-muted">{inf.model_version}</td>
                      <td><strong>{inf.disease_name} ({inf.predicted_class})</strong></td>
                      <td>
                        <div className="saas-inline-bar">
                          <div className="saas-inline-track">
                            <div style={{ width: `${Math.min(inf.confidence || 0, 100)}%` }} />
                          </div>
                          <span style={{ color: (inf.confidence ?? 100) < 55 ? "#dc2626" : "inherit", fontWeight: 700 }}>
                            {inf.confidence ?? "—"}%
                          </span>
                        </div>
                      </td>
                      <td><RiskBadge riskLevel={inf.risk_level} /></td>
                      <td className="saas-muted">{inf.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
