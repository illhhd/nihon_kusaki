"use client";

interface KPICardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
  className?: string;
}

export default function KPICard({ label, value, sub, accent, className = "" }: KPICardProps) {
  return (
    <div className={`kpi-card ${accent ? "border-kusaki-300 bg-kusaki-50/30" : ""} ${className}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}
