export default function ProgressRing({ value = 0, goal = 1, size = 160, stroke = 12, color = '#10b981' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, value / (goal || 1));
  const offset = circ * (1 - pct);
  const isOver = value > goal;

  return (
    <div className="progress-ring-wrap">
      <svg className="progress-ring" width={size} height={size}>
        <circle className="progress-ring-bg" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle
          className="progress-ring-fill"
          cx={size / 2} cy={size / 2} r={r}
          strokeWidth={stroke}
          stroke={isOver ? '#ef4444' : color}
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="progress-ring-text">
        <span className="progress-ring-value">{Math.round(value)}</span>
        <span className="progress-ring-label">of {goal} kcal</span>
      </div>
    </div>
  );
}
