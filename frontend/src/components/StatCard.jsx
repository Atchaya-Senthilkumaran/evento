function StatCard({ title, value, subtitle, icon, iconBg, iconColor }) {
  return (
    <div className="stat-card">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <p className="text-secondary small fw-medium mb-1">{title}</p>
          <h3 className="fw-bold mb-1">{value}</h3>
          {subtitle && <span className="text-secondary small">{subtitle}</span>}
        </div>
        <div
          className="stat-icon-box flex-shrink-0"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          <i className={`bi ${icon}`} />
        </div>
      </div>
    </div>
  );
}

export default StatCard;
