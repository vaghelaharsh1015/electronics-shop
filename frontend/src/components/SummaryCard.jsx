export default function SummaryCard({ label, value, variant = 'default' }) {
  return (
    <div className="card">
      <div className="summary-card-label">{label}</div>
      <div className={`summary-card-value ${variant === 'warning' ? 'warning' : ''}`}>
        {value}
      </div>
    </div>
  );
}
