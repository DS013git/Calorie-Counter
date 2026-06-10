import { useState, useEffect } from 'react';
import { BarChart2, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  AreaChart, Area,
} from 'recharts';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, getWeekStart, addDays, getDayName } from '../utils/helpers';

const COLORS = {
  calories: '#10b981',
  protein:  '#3b82f6',
  carbs:    '#f59e0b',
  fat:      '#ec4899',
};

export default function Analytics() {
  const { user } = useAuth();
  const [period, setPeriod]   = useState('week');
  const [weekData, setWeekData] = useState([]);
  const [loading, setLoading]   = useState(true);

  const loadWeekData = async () => {
    setLoading(true);
    try {
      const start = getWeekStart();
      const { data } = await api.get(`/logs/weekly?startDate=${start}`);
      const labeled = data.map((d) => ({
        ...d,
        day: getDayName(d.date),
      }));
      setWeekData(labeled);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadWeekData(); }, []);

  // Averages
  const hasData   = weekData.some((d) => d.calories > 0);
  const daysWithData = weekData.filter((d) => d.calories > 0);
  const avg = (key) => daysWithData.length
    ? Math.round(daysWithData.reduce((s, d) => s + d[key], 0) / daysWithData.length)
    : 0;

  const avgCal  = avg('calories');
  const avgProt = avg('protein');
  const avgCarb = avg('carbs');
  const avgFat  = avg('fat');

  // Macro pie data (based on averages)
  const totalMacroCalories = avgProt * 4 + avgCarb * 4 + avgFat * 9;
  const pieData = totalMacroCalories > 0 ? [
    { name: 'Protein',      value: Math.round((avgProt * 4 / totalMacroCalories) * 100), grams: avgProt,  color: COLORS.protein  },
    { name: 'Carbohydrates',value: Math.round((avgCarb * 4 / totalMacroCalories) * 100), grams: avgCarb,  color: COLORS.carbs    },
    { name: 'Fat',          value: Math.round((avgFat  * 9 / totalMacroCalories) * 100), grams: avgFat,   color: COLORS.fat      },
  ] : [];

  const calGoal = user?.dailyCalorieGoal || 2000;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 700 }}>Analytics</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.875rem', marginTop: '.125rem' }}>
            Your nutrition trends this week
          </p>
        </div>
        <div className="analytics-period">
          <button className={`period-btn ${period === 'week' ? 'active' : ''}`} onClick={() => setPeriod('week')}>This Week</button>
        </div>
      </div>

      {/* Average stat cards */}
      <div className="analytics-avg-grid">
        {[
          { label: 'Avg Calories', val: avgCal,  unit: 'kcal', color: COLORS.calories, bg: '#ecfdf5' },
          { label: 'Avg Protein',  val: avgProt, unit: 'g',    color: COLORS.protein,  bg: '#dbeafe' },
          { label: 'Avg Carbs',    val: avgCarb, unit: 'g',    color: COLORS.carbs,    bg: '#fef3c7' },
          { label: 'Avg Fat',      val: avgFat,  unit: 'g',    color: COLORS.fat,      bg: '#fce7f3' },
        ].map((s) => (
          <div key={s.label} className="avg-card">
            <div style={{ width: 32, height: 32, borderRadius: 8, background: s.bg, margin: '0 auto .5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: s.color }} />
            </div>
            <div className="avg-val" style={{ color: s.color }}>{s.val}<span style={{ fontSize: '.875rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: 2 }}>{s.unit}</span></div>
            <div className="avg-label">{s.label}</div>
            {s.label.includes('Cal') && calGoal > 0 && (
              <div style={{ fontSize: '.72rem', color: avgCal > calGoal ? 'var(--danger)' : 'var(--primary)', marginTop: '.25rem', fontWeight: 500 }}>
                {avgCal > calGoal ? `${avgCal - calGoal} over goal` : `${calGoal - avgCal} under goal`}
              </div>
            )}
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      ) : !hasData ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
          <h3 style={{ fontWeight: 600, marginBottom: '.5rem' }}>No data yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '.875rem' }}>Start logging meals to see your weekly analytics here.</p>
        </div>
      ) : (
        <>
          {/* Calorie Bar Chart */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 className="section-title" style={{ marginBottom: 0 }}>
                <BarChart2 size={18} style={{ color: 'var(--primary)' }} /> Daily Calories
              </h3>
              <span className="badge badge-green">Goal: {calGoal} kcal</span>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={weekData} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v) => [`${v} kcal`, 'Calories']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '.8125rem' }}
                />
                <Bar dataKey="calories" fill="#10b981" radius={[4, 4, 0, 0]}>
                  {weekData.map((entry, i) => (
                    <Cell key={i} fill={entry.calories > calGoal ? '#ef4444' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Macro Area Chart */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 className="section-title" style={{ marginBottom: '1rem' }}>
              <TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Weekly Macros (g)
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={weekData} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  {[['prot', COLORS.protein], ['carb', COLORS.carbs], ['fat', COLORS.fat]].map(([id, color]) => (
                    <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={color} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}g`} />
                <Tooltip
                  formatter={(v, name) => [`${v}g`, name]}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '.8125rem' }}
                />
                <Area type="monotone" dataKey="protein" name="Protein" stroke={COLORS.protein} fill="url(#prot)" strokeWidth={2} />
                <Area type="monotone" dataKey="carbs"   name="Carbs"   stroke={COLORS.carbs}   fill="url(#carb)" strokeWidth={2} />
                <Area type="monotone" dataKey="fat"     name="Fat"     stroke={COLORS.fat}     fill="url(#fat)"  strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Macro pie */}
          {pieData.length > 0 && (
            <div className="grid-2">
              <div className="card">
                <h3 className="section-title" style={{ marginBottom: '1rem' }}>Macro Distribution</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => [`${v}%`]} contentStyle={{ borderRadius: 8, fontSize: '.8125rem' }} />
                    <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '.8125rem' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <h3 className="section-title" style={{ marginBottom: '1rem' }}>Macro Summary</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                  {pieData.map((macro) => (
                    <div key={macro.name}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.25rem' }}>
                        <span style={{ fontSize: '.875rem', fontWeight: 500 }}>{macro.name}</span>
                        <span style={{ fontSize: '.875rem', color: 'var(--text-muted)' }}>{macro.grams}g · {macro.value}%</span>
                      </div>
                      <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${macro.value}%`, background: macro.color, borderRadius: 3 }} />
                      </div>
                    </div>
                  ))}
                  <div style={{ padding: '.75rem', background: 'var(--bg-hover)', borderRadius: 8, marginTop: '.25rem' }}>
                    <div style={{ fontSize: '.75rem', color: 'var(--text-muted)', marginBottom: '.25rem' }}>Recommended split</div>
                    <div style={{ fontSize: '.8125rem' }}>Protein 20–30% · Carbs 45–55% · Fat 20–35%</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
