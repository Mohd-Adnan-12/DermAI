import React from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  Info,
  Layers,
  Lock,
  Shield,
  Sparkles,
  Stethoscope,
  User,
  UserCheck,
  Users,
} from "lucide-react";

const ROLE_CONFIG = {
  patient: {
    pill: "Patient Registration",
    title: "Start Your Skin Health Journey",
    subtitle:
      "Create a secure patient profile to upload smartphone lesion photos, verify image sharpness, and receive multimodal AI screening reports.",
    footer: "End-to-end encrypted patient health records",
    features: [
      {
        icon: Camera,
        title: "Automated Image Quality Gate",
        desc: "OpenCV Laplacian checks blur and lighting before analysis.",
      },
      {
        icon: Sparkles,
        title: "Explainable AI (Grad-CAM)",
        desc: "Visual attention heatmaps highlight key lesion regions.",
      },
      {
        icon: FileText,
        title: "Instant Reports & Email Alerts",
        desc: "Download PDF, CSV, and JSON clinical summaries anytime.",
      },
    ],
  },
  clinician: {
    pill: "Clinician Credentialing",
    title: "Join the Dermatological Clinical Network",
    subtitle:
      "Apply for medical reviewer credentials to access prioritized triage queues, inspect Grad-CAM saliency maps, and verify patient diagnoses.",
    footer: "Strictly governed by medical administrator approval",
    features: [
      {
        icon: Stethoscope,
        title: "Prioritized Triage Queues",
        desc: "Automated sorting by malignancy risk level and urgency.",
      },
      {
        icon: Eye,
        title: "Dual-View Grad-CAM Inspection",
        desc: "Compare raw lesion images alongside thermal attention maps.",
      },
      {
        icon: CheckCircle2,
        title: "Verified Clinical Sign-Off",
        desc: "Record observations and dispatch clinician-reviewed alerts.",
      },
    ],
  },
  researcher: {
    pill: "Medical Research Access",
    title: "Clinical Cohort & Epidemiological Research",
    subtitle:
      "Analyze anonymized PAD-UFES-20 and live screening cohorts, inspect disease & anatomical distributions, and export research datasets.",
    footer: "De-identified clinical research workspace (zero patient PII)",
    features: [
      {
        icon: FlaskConical,
        title: "Anonymized Cohort Explorer",
        desc: "Browse de-identified patient demographics, symptoms, and outcomes.",
      },
      {
        icon: BarChart3,
        title: "Epidemiological Distributions",
        desc: "Track lesion frequency across anatomical sites and risk tiers.",
      },
      {
        icon: FileText,
        title: "One-Click Research Exports",
        desc: "Download structured CSV and JSON cohorts for statistical analysis.",
      },
    ],
  },
  ml_engineer: {
    pill: "MLOps & Model Engineering",
    title: "Monitor & Benchmark DermAI Neural Models",
    subtitle:
      "Inspect EfficientNet-B0 multimodal fusion telemetry, compare CNN benchmarks, track confidence drift, and audit Grad-CAM attention layers.",
    footer: "PyTorch · EfficientNet-B0 + 64-dim Metadata Fusion",
    features: [
      {
        icon: BrainCircuit,
        title: "Architecture Benchmarks",
        desc: "Compare EfficientNet-B0, ResNet50, MobileNetV2, and ConvNeXt-Tiny.",
      },
      {
        icon: Activity,
        title: "Live Inference & Drift Monitor",
        desc: "Track mean prediction confidence and flag low-confidence (<55%) cases.",
      },
      {
        icon: Layers,
        title: "Grad-CAM MBConv6 Telemetry",
        desc: "Audit visual saliency activations and preprocessing pipelines.",
      },
    ],
  },
  admin: {
    pill: "System Governance",
    title: "Administrator Provisioning & Access",
    subtitle:
      "DermAI administrator accounts govern clinician credentialing, user roles, and clinical telemetry under strict Role-Based Access Control.",
    footer: "Protected by RBAC & Argon2 cryptographic hashing",
    features: [
      {
        icon: UserCheck,
        title: "Clinician Credential Approvals",
        desc: "Verify and activate incoming dermatologist applications.",
      },
      {
        icon: Users,
        title: "Platform User Directory",
        desc: "Manage patient, clinician, researcher, and ML engineer permissions.",
      },
      {
        icon: Database,
        title: "Live Telemetry & Model Health",
        desc: "Monitor PostgreSQL status and EfficientNet-B0 inference.",
      },
    ],
  },
};

export default function AuthRegisterView({
  activeTab, // "patient" | "clinician" | "researcher" | "ml_engineer" | "admin"
  onSwitchTab,
  onBackToLogin,
  onBackToLanding,
  onGoToAdminLogin,
  handleRegister,
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  patientAge,
  setPatientAge,
  patientGender,
  setPatientGender,
  medicalHistory,
  setMedicalHistory,
  previousSkinTreatments,
  setPreviousSkinTreatments,
  currentMedications,
  setCurrentMedications,
  loading,
  message,
}) {
  const cfg = ROLE_CONFIG[activeTab] || ROLE_CONFIG.patient;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const backendRole =
    activeTab === "clinician"
      ? "clinician"
      : activeTab === "researcher"
      ? "researcher"
      : activeTab === "ml_engineer"
      ? "ml_engineer"
      : "user";

  const formTitleMap = {
    patient: "Create Patient Account",
    clinician: "Clinician Registration",
    researcher: "Medical Researcher Registration",
    ml_engineer: "ML Engineer Registration",
  };

  const formSubMap = {
    patient: "Enter your credentials and baseline clinical profile for personalized screening.",
    clinician: "Apply for dermatological reviewer access on the DermAI platform.",
    researcher: "Register for de-identified clinical cohort analytics and research exports.",
    ml_engineer: "Register for MLOps telemetry, model benchmarks, and inference monitoring.",
  };

  const namePlaceholderMap = {
    patient: "Jane Doe",
    clinician: "Dr. Jane Doe",
    researcher: "Dr. Alex Rivera",
    ml_engineer: "Samira Patel",
  };

  const emailPlaceholderMap = {
    patient: "you@example.com",
    clinician: "doctor@hospital.org",
    researcher: "researcher@university.edu",
    ml_engineer: "mlops@dermai.ai",
  };

  return (
    <main className="saas-auth-page">
      <div className="saas-auth-shell">
        {/* Left Hero Column */}
        <section className={`saas-auth-hero tone-${activeTab}`}>
          <div className="saas-auth-hero-top">
            <div
              className="saas-auth-brand"
              onClick={onBackToLanding}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onBackToLanding();
              }}
            >
              <img src="/dermai-icon.svg" alt="DermAI" className="saas-auth-logo" />
              <div>
                <strong>DermAI</strong>
                <span>Clinical AI Platform</span>
              </div>
            </div>

            <span className="saas-auth-status-pill">
              <span className="saas-auth-pulse" />
              {cfg.pill}
            </span>

            <h2 className="saas-auth-hero-title">{cfg.title}</h2>
            <p className="saas-auth-hero-sub">{cfg.subtitle}</p>

            <div className="saas-auth-feature-list">
              {cfg.features.map((f, idx) => {
                const Icon = f.icon;
                return (
                  <div key={idx} className="saas-auth-feature-card">
                    <div className="saas-auth-feature-icon">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4>{f.title}</h4>
                      <p>{f.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="saas-auth-hero-footer">
            <Lock size={14} />
            <span>{cfg.footer}</span>
          </div>
        </section>

        {/* Right Form Column */}
        <section className="saas-auth-form-col">
          <div className="saas-auth-card">
            <div className="saas-auth-card-top">
              <button
                type="button"
                className="saas-auth-back-btn"
                onClick={onBackToLogin}
              >
                <ArrowLeft size={15} />
                <span>Back to Sign In</span>
              </button>

              <div className="saas-auth-mobile-brand" onClick={onBackToLanding}>
                <img src="/dermai-icon.svg" alt="DermAI" />
                <span>DermAI</span>
              </div>
            </div>

            {/* Role Switcher Tabs (5 roles) */}
            <div className="saas-role-tabs five-tabs" role="tablist" aria-label="Account Registration Type">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "patient"}
                className={`saas-role-tab ${activeTab === "patient" ? "active" : ""}`}
                onClick={() => onSwitchTab("patient")}
              >
                <User size={14} />
                <span>Patient</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "clinician"}
                className={`saas-role-tab ${activeTab === "clinician" ? "active" : ""}`}
                onClick={() => onSwitchTab("clinician")}
              >
                <Stethoscope size={14} />
                <span>Clinician</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "researcher"}
                className={`saas-role-tab ${activeTab === "researcher" ? "active" : ""}`}
                onClick={() => onSwitchTab("researcher")}
              >
                <FlaskConical size={14} />
                <span>Researcher</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "ml_engineer"}
                className={`saas-role-tab ${activeTab === "ml_engineer" ? "active" : ""}`}
                onClick={() => onSwitchTab("ml_engineer")}
              >
                <Cpu size={14} />
                <span>ML Eng</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "admin"}
                className={`saas-role-tab ${activeTab === "admin" ? "active" : ""}`}
                onClick={() => onSwitchTab("admin")}
              >
                <Shield size={14} />
                <span>Admin</span>
              </button>
            </div>

            {activeTab === "admin" ? (
              <div className="saas-admin-provision-box">
                <div className="saas-auth-header">
                  <h1>Administrator Access</h1>
                  <p>
                    For clinical data security, Administrator accounts cannot be self-registered publicly.
                  </p>
                </div>

                <div className="saas-provision-notice">
                  <Shield size={20} />
                  <div>
                    <strong>Role-Based Provisioning Policy</strong>
                    <p>
                      System Administrators are provisioned directly by an existing administrator inside the Admin Console or via secure server environment configuration.
                    </p>
                  </div>
                </div>

                <div className="saas-provision-steps">
                  <div className="saas-provision-step">
                    <span className="step-num">1</span>
                    <div>
                      <strong>Existing Admin Promotion</strong>
                      <p>An active administrator can elevate any verified account to Admin in User Management.</p>
                    </div>
                  </div>
                  <div className="saas-provision-step">
                    <span className="step-num">2</span>
                    <div>
                      <strong>Already Have Admin Credentials?</strong>
                      <p>Proceed directly to the Administrator Login Console to sign in.</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="saas-auth-submit-btn tone-admin"
                  onClick={onGoToAdminLogin}
                >
                  <span>Go to Administrator Login</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            ) : (
              <>
                <div className="saas-auth-header">
                  <h1>{formTitleMap[activeTab]}</h1>
                  <p>{formSubMap[activeTab]}</p>
                </div>

                {activeTab === "clinician" && (
                  <div className="saas-auth-info-banner">
                    <Info size={17} />
                    <span>
                      Clinician accounts require administrator approval before case review access is activated.
                    </span>
                  </div>
                )}

                <form
                  onSubmit={(e) => handleRegister(e, backendRole)}
                  className="saas-auth-form"
                >
                  <div className="saas-form-section-label">Account Credentials</div>

                  <div className="saas-form-grid-2">
                    <div className="saas-input-group">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        placeholder={namePlaceholderMap[activeTab]}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="saas-input-group">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        placeholder={emailPlaceholderMap[activeTab]}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="saas-form-grid-2">
                    <div className="saas-input-group">
                      <label>Password (min 8 chars) *</label>
                      <div className="saas-password-wrap">
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="At least 8 characters"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          minLength={8}
                          required
                        />
                        <button
                          type="button"
                          className="saas-eye-btn"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>

                    <div className="saas-input-group">
                      <label>Confirm Password *</label>
                      <div className="saas-password-wrap">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          minLength={8}
                          required
                        />
                        <button
                          type="button"
                          className="saas-eye-btn"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                        >
                          {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                      {passwordsMismatch && (
                        <span className="saas-field-error">Passwords do not match</span>
                      )}
                    </div>
                  </div>

                  {activeTab === "patient" && (
                    <div className="saas-clinical-subcard">
                      <div className="saas-form-section-label">
                        Clinical Profile Metadata (Used by Multimodal AI)
                      </div>

                      <div className="saas-form-grid-2">
                        <div className="saas-input-group">
                          <label>Age *</label>
                          <input
                            type="number"
                            placeholder="e.g. 45"
                            value={patientAge}
                            onChange={(e) => setPatientAge(e.target.value)}
                            min={1}
                            max={120}
                            required
                          />
                        </div>

                        <div className="saas-input-group">
                          <label>Biological Sex</label>
                          <select
                            value={patientGender}
                            onChange={(e) => setPatientGender(e.target.value)}
                          >
                            <option value="">Select sex</option>
                            <option value="female">Female</option>
                            <option value="male">Male</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="saas-input-group">
                        <label>Relevant Medical History</label>
                        <textarea
                          rows={2}
                          placeholder="e.g. Frequent sun exposure, family history of melanoma"
                          value={medicalHistory}
                          onChange={(e) => setMedicalHistory(e.target.value)}
                        />
                      </div>

                      <div className="saas-form-grid-2">
                        <div className="saas-input-group">
                          <label>Previous Skin Treatments</label>
                          <input
                            type="text"
                            placeholder="e.g. Cryotherapy, excision, none"
                            value={previousSkinTreatments}
                            onChange={(e) => setPreviousSkinTreatments(e.target.value)}
                          />
                        </div>

                        <div className="saas-input-group">
                          <label>Current Medications</label>
                          <input
                            type="text"
                            placeholder="e.g. Immunosuppressants, none"
                            value={currentMedications}
                            onChange={(e) => setCurrentMedications(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {message && (
                    <div className="saas-auth-alert" role="alert">
                      <Info size={16} />
                      <span>{message}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className={`saas-auth-submit-btn tone-${activeTab}`}
                    disabled={loading || passwordsMismatch}
                  >
                    <span>
                      {loading
                        ? "Creating Account..."
                        : activeTab === "clinician"
                        ? "Submit Clinician Application"
                        : activeTab === "researcher"
                        ? "Create Researcher Account"
                        : activeTab === "ml_engineer"
                        ? "Create ML Engineer Account"
                        : "Create Patient Account"}
                    </span>
                    <ArrowRight size={17} />
                  </button>
                </form>

                <div className="saas-auth-footer-switch">
                  <span>Already have an account?</span>
                  <button type="button" onClick={onBackToLogin}>
                    Sign In →
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
