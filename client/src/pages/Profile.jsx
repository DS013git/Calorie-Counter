import { useState, useEffect } from 'react';
import { Save, Calculator, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { getBMI, getBMIInfo } from '../utils/helpers';

const ACTIVITY_OPTIONS = [
  { value: 'sedentary',   label: 'Sedentary (little/no exercise)' },
  { value: 'light',       label: 'Lightly active (1–3 days/wk)' },
  { value: 'moderate',    label: 'Moderately active (3–5 days/wk)' },
  { value: 'active',      label: 'Active (6–7 days/wk)' },
  { value: 'very_active', label: 'Very active (hard exercise daily)' },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: '', age: '', gender: 'other', height: '', weight: '', activityLevel: 'moderate', goal: 'maintain' });
  const [goals, setGoals]     = useState({ dailyCalorieGoal: '', proteinGoal: '', carbGoal: '', fatGoal: '', waterGoal: '' });
  const [saving, setSaving]   = useState(false);
  const [savingGoals, setSavingGoals] = useState(false);
  const [recalc, setRecalc]   = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', age: user.age || '', gender: user.gender || 'other', height: user.height || '', weight: user.weight || '', activityLevel: user.activityLevel || 'moderate', goal: user.goal || 'maintain' });
      setGoals({ dailyCalorieGoal: user.dailyCalorieGoal || '', proteinGoal: user.proteinGoal || '', carbGoal: user.carbGoal || '', fatGoal: user.fatGoal || '', waterGoal: user.waterGoal || '' });
    }
  }, [user]);

  const setP = (k) => (e) => setProfile((f) => ({ ...f, [k]: e.target.value }));
  const setG = (k) => (e) => setGoals((f) => ({ ...f, [k]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/profile', profile);
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally { setSaving(false); }
  };

  const saveGoals = async (e) => {
    e.preventDefault();
    setSavingGoals(true);
    try {
      const { data } = await api.put('/profile/goals', goals);
      updateUser(data);
      toast.success('Goals updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save goals');
    } finally { setSavingGoals(false); }
  };

  const recalculate = async () => {
    setRecalc(true);
    try {
      const { data } = await api.post('/profile/recalculate');
      updateUser(data);
      setGoals({ dailyCalorieGoal: data.dailyCalorieGoal, proteinGoal: data.proteinGoal, carbGoal: data.carbGoal, fatGoal: data.fatGoal, waterGoal: data.waterGoal });
      toast.success('Goals recalculated! 🎯');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Please complete your profile first');
    } finally { setRecalc(false); }
  };

  const bmi = getBMI(user?.weight, user?.height);
  const bmiInfo = getBMIInfo(bmi);

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-avatar-lg">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-email">{user?.email}</div>
          {bmi && (
            <div style={{ marginTop: '.5rem', display: 'flex', gap: '.5rem', alignItems: 'center' }}>
              <span className="badge badge-green">BMI: {bmi}</span>
              <span className="badge" style={{ background: bmiInfo.color + '22', color: bmiInfo.color }}>{bmiInfo.label}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem' }}>
        {/* Personal Info */}
        <div className="card">
          <h3 className="section-title"><User size={18} style={{ color: 'var(--primary)' }} /> Personal Info</h3>
          <form onSubmit={saveProfile}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={profile.name} onChange={setP('name')} placeholder="Jane Doe" required />
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" value={profile.age} onChange={setP('age')} placeholder="25" min="10" max="100" />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-select" value={profile.gender} onChange={setP('gender')}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Height (cm)</label>
                <input className="form-input" type="number" value={profile.height} onChange={setP('height')} placeholder="170" min="100" max="250" />
              </div>
              <div className="form-group">
                <label className="form-label">Weight (kg)</label>
                <input className="form-input" type="number" step="0.1" value={profile.weight} onChange={setP('weight')} placeholder="70" min="30" max="300" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Activity Level</label>
              <select className="form-select" value={profile.activityLevel} onChange={setP('activityLevel')}>
                {ACTIVITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Fitness Goal</label>
              <select className="form-select" value={profile.goal} onChange={setP('goal')}>
                <option value="lose">🎯 Lose weight</option>
                <option value="maintain">⚖️ Maintain weight</option>
                <option value="gain">💪 Gain muscle</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving…' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Nutrition Goals */}
        <div>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 className="section-title" style={{ marginBottom: 0 }}>
                <Calculator size={18} style={{ color: 'var(--primary)' }} /> Nutrition Goals
              </h3>
              <button className="btn btn-outline btn-sm" onClick={recalculate} disabled={recalc}>
                {recalc ? 'Calculating…' : '⚡ Auto-Calculate'}
              </button>
            </div>
            <p className="form-hint" style={{ marginBottom: '1rem' }}>
              Goals are calculated using Mifflin–St Jeor formula. You can also set them manually.
            </p>
            <form onSubmit={saveGoals}>
              <div className="goals-grid">
                {[
                  { key: 'dailyCalorieGoal', label: 'Daily Calories', unit: 'kcal', color: '#f59e0b' },
                  { key: 'proteinGoal',      label: 'Protein',        unit: 'g',    color: '#3b82f6' },
                  { key: 'carbGoal',         label: 'Carbohydrates',  unit: 'g',    color: '#f97316' },
                  { key: 'fatGoal',          label: 'Fat',            unit: 'g',    color: '#ec4899' },
                ].map(({ key, label, unit, color }) => (
                  <div key={key} className="goal-input-card" style={{ borderColor: color + '44' }}>
                    <label style={{ color }}>{label}</label>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '.25rem' }}>
                      <input
                        type="number"
                        value={goals[key]}
                        onChange={setG(key)}
                        min="0"
                        style={{ color }}
                      />
                      <span>{unit}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="goal-input-card" style={{ marginTop: '.75rem', borderColor: '#93c5fd' }}>
                <label style={{ color: '#3b82f6' }}>Water Goal</label>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '.25rem' }}>
                  <input type="number" value={goals.waterGoal} onChange={setG('waterGoal')} min="0" style={{ color: '#3b82f6' }} />
                  <span>ml / day</span>
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '1rem' }} disabled={savingGoals}>
                <Save size={16} /> {savingGoals ? 'Saving…' : 'Save Goals'}
              </button>
            </form>
          </div>

          {/* Account info */}
          <div className="card">
            <h3 className="section-title" style={{ marginBottom: '1rem' }}>Account</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
              {[
                { label: 'Email', value: user?.email },
                { label: 'Member since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—' },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '.875rem', color: 'var(--text-muted)' }}>{row.label}</span>
                  <span style={{ fontSize: '.875rem', fontWeight: 500 }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
