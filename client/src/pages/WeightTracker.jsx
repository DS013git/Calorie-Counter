import { useState, useEffect } from 'react';
import { Scale, Plus, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatDateShort } from '../utils/helpers';

export default function WeightTracker() {
  const { user } = useAuth();
  const [entries, setEntries]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [form, setForm]         = useState({ weight: '', unit: 'kg', date: formatDate(new Date()), notes: '' });
  const [submitting, setSubmit] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/weight');
      setEntries(data);
    } catch { toast.error('Could not load weight data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.weight) return toast.error('Please enter a weight');
    setSubmit(true);
    try {
      await api.post('/weight', form);
      toast.success('Weight logged! 💪');
      setForm((f) => ({ ...f, weight: '', notes: '' }));
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally { setSubmit(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this entry?')) return;
    try {
      await api.delete(`/weight/${id}`);
      toast.success('Entry deleted');
      load();
    } catch { toast.error('Failed to delete'); }
  };

  const sorted = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date));
  const chartData = sorted.slice(-30).map((e) => ({
    date: formatDateShort(formatDate(new Date(e.date))),
    weight: e.weight,
  }));

  const latest  = entries[0];
  const oldest  = entries[entries.length - 1];
  const change  = latest && oldest && entries.length > 1 ? (latest.weight - oldest.weight).toFixed(1) : null;
  const avgWeight = entries.length
    ? (entries.reduce((s, e) => s + e.weight, 0) / entries.length).toFixed(1)
    : null;

  const bmi = user?.height && latest
    ? Math.round((latest.weight / Math.pow(user.height / 100, 2)) * 10) / 10
    : null;

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 700 }}>Weight Tracker</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '.875rem', marginTop: '.125rem' }}>
          Monitor your weight journey over time
        </p>
      </div>

      {/* Stat cards */}
      <div className="weight-stat-row">
        <div className="weight-stat-card">
          <div className="stat-val">{latest ? latest.weight : '—'}<span className="stat-unit">kg</span></div>
          <div className="stat-label">Current Weight</div>
          {change !== null && (
            <div className="stat-change" style={{ color: parseFloat(change) <= 0 ? 'var(--primary)' : 'var(--danger)' }}>
              {parseFloat(change) <= 0 ? <TrendingDown size={14} style={{ display: 'inline' }} /> : <TrendingUp size={14} style={{ display: 'inline' }} />}
              {' '}{change > 0 ? '+' : ''}{change} kg total
            </div>
          )}
        </div>
        <div className="weight-stat-card">
          <div className="stat-val">{avgWeight || '—'}<span className="stat-unit">kg</span></div>
          <div className="stat-label">Average Weight</div>
          <div className="stat-change" style={{ color: 'var(--text-muted)' }}>From {entries.length} entries</div>
        </div>
        <div className="weight-stat-card">
          <div className="stat-val" style={{ fontSize: bmi > 30 ? '1.5rem' : undefined, color: bmi < 18.5 ? '#3b82f6' : bmi < 25 ? 'var(--primary)' : bmi < 30 ? '#f59e0b' : 'var(--danger)' }}>
            {bmi || '—'}
          </div>
          <div className="stat-label">BMI</div>
          {bmi && (
            <div className="stat-change" style={{ color: bmi < 18.5 ? '#3b82f6' : bmi < 25 ? 'var(--primary)' : bmi < 30 ? '#f59e0b' : 'var(--danger)' }}>
              {bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'}
            </div>
          )}
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 1 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="section-title"><Scale size={18} style={{ color: 'var(--primary)' }} /> Weight History</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${v}kg`}
              />
              <Tooltip
                formatter={(v) => [`${v} kg`, 'Weight']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '.8125rem' }}
              />
              {user?.weight && (
                <ReferenceLine y={user.weight} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Profile', position: 'insideTopRight', fontSize: 10 }} />
              )}
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Add weight */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 className="section-title"><Plus size={18} style={{ color: 'var(--primary)' }} /> Log Weight</h3>
        <form onSubmit={handleAdd}>
          <div className="weight-form">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Weight</label>
              <input
                className="form-input"
                type="number"
                step="0.1"
                min="20"
                max="400"
                placeholder="70.5"
                value={form.weight}
                onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Unit</label>
              <select className="form-select" value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}>
                <option value="kg">kg</option>
                <option value="lbs">lbs</option>
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Date</label>
              <input
                className="form-input"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ alignSelf: 'flex-end' }}>
              <Plus size={16} />
              {submitting ? 'Saving…' : 'Log'}
            </button>
          </div>
          <div className="form-group" style={{ marginTop: '.75rem', marginBottom: 0 }}>
            <label className="form-label">Notes (optional)</label>
            <input
              className="form-input"
              placeholder="e.g. After morning workout"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>
        </form>
      </div>

      {/* History */}
      <div className="card">
        <h3 className="section-title">Recent Entries</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="spinner" style={{ margin: '0 auto' }} />
          </div>
        ) : entries.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem', fontSize: '.875rem' }}>
            No weight entries yet. Log your first one above!
          </p>
        ) : (
          <div className="weight-history">
            {entries.slice(0, 20).map((entry, i) => {
              const prev = entries[i + 1];
              const delta = prev ? (entry.weight - prev.weight).toFixed(1) : null;
              return (
                <div key={entry._id} className="weight-history-row">
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    {entry.notes && <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>{entry.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: '1rem' }}>{entry.weight}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '.8125rem' }}> {entry.unit}</span>
                    </div>
                    {delta !== null && (
                      <span className={`weight-change ${parseFloat(delta) > 0 ? 'up' : 'down'}`}>
                        {parseFloat(delta) > 0 ? '+' : ''}{delta}
                      </span>
                    )}
                    <button className="btn btn-ghost btn-icon" onClick={() => handleDelete(entry._id)} title="Delete">
                      <Trash2 size={15} style={{ color: 'var(--text-muted)' }} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
