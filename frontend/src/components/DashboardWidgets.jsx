import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

export const DISEASE_FULL_NAMES = {
  ACK: "Actinic Keratosis",
  BCC: "Basal Cell Carcinoma",
  MEL: "Melanoma",
  NEV: "Melanocytic Nevus",
  SCC: "Squamous Cell Carcinoma",
  SEK: "Seborrheic Keratosis",
};

export const DISEASE_COLORS = {
  MEL: "#EF4444",
  BCC: "#F97316",
  SCC: "#EC4899",
  ACK: "#F59E0B",
  NEV: "#10B981",
  SEK: "#0D9488",
};

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  tone = "blue",
  onClick,
  actionLabel,
}) {
  return (
    <article
      className={`saas-stat-card ${onClick ? "clickable" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className="saas-stat-top">
        <div className={`saas-stat-icon tone-${tone}`}>
          {Icon && <Icon size={20} strokeWidth={2} />}
        </div>
        {actionLabel && (
          <span className="saas-stat-action">
            {actionLabel} <ArrowUpRight size={14} />
          </span>
        )}
      </div>
      <div className="saas-stat-body">
        <span className="saas-stat-label">{label}</span>
        <div className="saas-stat-value">{value}</div>
        {subtext && <p className="saas-stat-sub">{subtext}</p>}
      </div>
    </article>
  );
}

export function RiskBadge({ riskLevel }) {
  if (!riskLevel) return null;
  const normalized = riskLevel.toLowerCase();
  let tone = "neutral";
  let Icon = CheckCircle2;

  if (normalized.includes("critical") || normalized.includes("high")) {
    tone = "danger";
    Icon = ShieldAlert;
  } else if (normalized.includes("moderate") || normalized.includes("review")) {
    tone = "warning";
    Icon = AlertTriangle;
  } else if (normalized.includes("low")) {
    tone = "success";
    Icon = CheckCircle2;
  }

  return (
    <span className={`saas-badge tone-${tone}`}>
      <Icon size={12} />
      <span>{riskLevel}</span>
    </span>
  );
}

export function StatusBadge({ status }) {
  const isReviewed = (status || "").toLowerCase() === "reviewed";
  return (
    <span className={`saas-badge tone-${isReviewed ? "success" : "warning"}`}>
      {isReviewed ? <CheckCircle2 size={12} /> : <Clock size={12} />}
      <span>{isReviewed ? "Reviewed" : "Pending Review"}</span>
    </span>
  );
}

export function DonutChart({ distribution = {}, emptyMessage = "No screening data recorded yet." }) {
  const entries = Object.entries(distribution || {})
    .filter(([, count]) => Number(count) > 0)
    .sort((a, b) => b[1] - a[1]);

  const total = entries.reduce((sum, [, count]) => sum + Number(count), 0);

  if (total === 0) {
    return (
      <div className="saas-chart-empty">
        <Sparkles size={24} className="empty-chart-icon" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  const size = 176;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="saas-donut-wrap">
      <div className="saas-donut-svg-box">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#F1F5F9"
            strokeWidth={strokeWidth}
          />
          {entries.map(([code, count], idx) => {
            const pct = Number(count) / total;
            const dashArray = `${pct * circumference} ${circumference}`;
            const dashOffset = -cumulativePercent * circumference;
            cumulativePercent += pct;
            const fallbackPalette = ["#2563EB", "#0D9488", "#F59E0B", "#EF4444", "#8B5CF6", "#10B981"];
            const color = DISEASE_COLORS[code] || fallbackPalette[idx % fallbackPalette.length];

            return (
              <circle
                key={code}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                className="saas-donut-segment"
              />
            );
          })}
        </svg>
        <div className="saas-donut-center">
          <strong>{total}</strong>
          <span>Total Scans</span>
        </div>
      </div>

      <div className="saas-donut-legend">
        {entries.map(([code, count], idx) => {
          const pct = Math.round((Number(count) / total) * 100);
          const fallbackPalette = ["#2563EB", "#0D9488", "#F59E0B", "#EF4444", "#8B5CF6", "#10B981"];
          const color = DISEASE_COLORS[code] || fallbackPalette[idx % fallbackPalette.length];
          return (
            <div key={code} className="saas-legend-row">
              <div className="saas-legend-left">
                <span className="saas-legend-dot" style={{ backgroundColor: color }} />
                <span className="saas-legend-name">
                  <strong>{code}</strong> · {DISEASE_FULL_NAMES[code] || code}
                </span>
              </div>
              <span className="saas-legend-val">
                {count} <em>({pct}%)</em>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarList({ items = [], emptyMessage = "No data available." }) {
  if (!items || items.length === 0) {
    return (
      <div className="saas-chart-empty">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  const maxVal = Math.max(...items.map((i) => Number(i.value) || 0), 1);

  return (
    <div className="saas-bar-list">
      {items.map((item) => {
        const pct = Math.round(((Number(item.value) || 0) / maxVal) * 100);
        return (
          <div key={item.label} className="saas-bar-item">
            <div className="saas-bar-meta">
              <span className="saas-bar-label">{item.label}</span>
              <span className="saas-bar-val">{item.displayValue ?? item.value}</span>
            </div>
            <div className="saas-bar-track">
              <div
                className="saas-bar-fill"
                style={{
                  width: `${pct}%`,
                  background: item.color || "linear-gradient(90deg, #2563EB, #0D9488)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DashboardEmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="saas-empty-state">
      <div className="saas-empty-icon">
        {Icon && <Icon size={28} strokeWidth={1.75} />}
      </div>
      <h4>{title}</h4>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="saas-btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="saas-skeleton-grid" aria-busy="true" aria-label="Loading dashboard data">
      <div className="saas-skeleton-card" />
      <div className="saas-skeleton-card" />
      <div className="saas-skeleton-card" />
      <div className="saas-skeleton-card" />
    </div>
  );
}
