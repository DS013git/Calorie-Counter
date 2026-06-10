import { useState } from 'react';
import { Droplets, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useNutrition } from '../context/NutritionContext';
import { useAuth } from '../context/AuthContext';
import { getPct } from '../utils/helpers';

const QUICK = [150, 250, 350, 500];

export default function WaterTracker() {
  const { user } = useAuth();
  const { water, selectedDate, refresh } = useNutrition();
  const [custom, setCustom] = useState('');
  const [loading, setLoading] = useState(false);

  const goal = user?.waterGoal || 2500;
  const total = water?.totalAmount || 0;
  const pct = getPct(total, goal);

  const addWater = async (amount) => {
    setLoading(true);
    try {
      await api.post('/water', { amount, date: selectedDate });
      refresh();
      toast.success(`+${amount}ml added 💧`);
    } catch {
      toast.error('Failed to add water');
    } finally {
      setLoading(false);
    }
  };

  const handleCustom = async (e) => {
    e.preventDefault();
    const amt = parseInt(custom);
    if (!amt || amt <= 0) return toast.error('Enter a valid amount');
    await addWater(amt);
    setCustom('');
  };

  return (
    <div className="card water-tracker">
      <div className="water-header">
        <span className="section-title" style={{ marginBottom: 0 }}>
          <Droplets size={18} style={{ color: '#3b82f6' }} />
          Water Intake
        </span>
        <div className="water-stat">
          <div className="water-stat-value">
            {total >= 1000 ? `${(total / 1000).toFixed(1)}L` : `${total}ml`}
          </div>
          <div className="water-stat-sub">of {goal}ml</div>
        </div>
      </div>

      <div className="water-bar-wrap">
        <div className="water-bar">
          <div className="water-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '.25rem' }}>
          <span style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>{pct}% of daily goal</span>
          <span style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>{Math.max(0, goal - total)}ml remaining</span>
        </div>
      </div>

      <div className="water-quick-btns">
        {QUICK.map((amt) => (
          <button key={amt} onClick={() => addWater(amt)} disabled={loading}>
            +{amt}ml
          </button>
        ))}
      </div>

      <form onSubmit={handleCustom} style={{ display: 'flex', gap: '.5rem', marginTop: '.625rem' }}>
        <input
          className="form-input"
          type="number"
          placeholder="Custom (ml)"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          min="1"
          max="2000"
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn btn-outline btn-sm" disabled={loading}>
          <Plus size={15} /> Add
        </button>
      </form>

      {water?.entries?.length > 0 && (
        <div className="water-entries">
          <p style={{ fontSize: '.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.375rem' }}>
            Today's entries
          </p>
          {water.entries.slice(-5).reverse().map((e, i) => (
            <div className="water-entry" key={i}>
              <span>{new Date(e.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              <span>+{e.amount}ml</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
