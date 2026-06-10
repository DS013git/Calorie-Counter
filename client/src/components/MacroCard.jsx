import { getPct } from '../utils/helpers';

const MACROS = {
  protein: { label: 'Protein', color: '#3b82f6', unit: 'g' },
  carbs:   { label: 'Carbs',   color: '#f59e0b', unit: 'g' },
  fat:     { label: 'Fat',     color: '#ec4899', unit: 'g' },
};

export default function MacroCard({ type = 'protein', value = 0, goal = 0 }) {
  const { label, color, unit } = MACROS[type] || MACROS.protein;
  const pct = getPct(value, goal);
  const isOver = value > goal;

  return (
    <div className="card macro-card">
      <div className="macro-header">
        <span className="macro-name">{label}</span>
        <span className="macro-values">
          <strong>{value}{unit}</strong> / {goal}{unit}
        </span>
      </div>
      <div className="macro-bar">
        <div
          className="macro-bar-fill"
          style={{ width: `${pct}%`, background: isOver ? '#ef4444' : color }}
        />
      </div>
      <p className="macro-pct">{pct}%{isOver ? ' ⚠️ over goal' : ''}</p>
    </div>
  );
}
