import { Link } from 'react-router-dom';
import { TrendingUp, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNutrition } from '../context/NutritionContext';
import { getGreeting, formatDateDisplay, formatDate, getPct } from '../utils/helpers';
import ProgressRing from '../components/ProgressRing';
import MacroCard from '../components/MacroCard';
import MealSection from '../components/MealSection';
import WaterTracker from '../components/WaterTracker';

export default function Dashboard() {
  const { user } = useAuth();
  const { summary, meals, loading, selectedDate } = useNutrition();

  const cal    = summary?.totalCalories  || 0;
  const prot   = summary?.totalProtein   || 0;
  const carbs  = summary?.totalCarbs     || 0;
  const fat    = summary?.totalFat       || 0;

  const calGoal  = user?.dailyCalorieGoal || 2000;
  const remaining = Math.max(0, calGoal - cal);
  const isOver    = cal > calGoal;

  const bmi = user?.height && user?.weight
    ? Math.round((user.weight / Math.pow(user.height / 100, 2)) * 10) / 10
    : null;

  return (
    <div>
      {/* Greeting */}
      <div className="dash-greeting fade-in">
        <h1>{getGreeting()}, {user?.name?.split(' ')[0]}! 👋</h1>
        <p>{formatDateDisplay(formatDate(new Date()))} · {isOver ? '⚠️ Over calorie goal' : `${remaining} kcal remaining today`}</p>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      )}

      {!loading && (
        <>
          {/* Summary Row */}
          <div className="dash-summary">
            <div className={`dash-calorie-card ${isOver ? 'calorie-over' : ''}`}>
              <ProgressRing value={cal} goal={calGoal} size={160} stroke={12} />
              <p className="remaining">
                {isOver
                  ? <><strong style={{ color: 'var(--danger)' }}>+{cal - calGoal}</strong> kcal over</>
                  : <><strong>{remaining}</strong> kcal left</>
                }
              </p>
            </div>

            <div className="dash-macros">
              <MacroCard type="protein" value={prot}  goal={user?.proteinGoal || 100} />
              <MacroCard type="carbs"   value={carbs} goal={user?.carbGoal    || 250} />
              <MacroCard type="fat"     value={fat}   goal={user?.fatGoal     || 65}  />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            {[
              { label: 'Calories', val: cal,  unit: 'kcal', color: '#f59e0b', bg: '#fef3c7' },
              { label: 'Protein',  val: prot, unit: 'g',    color: '#3b82f6', bg: '#dbeafe' },
              { label: 'Carbs',    val: carbs,unit: 'g',    color: '#f97316', bg: '#ffedd5' },
              { label: 'Fat',      val: fat,  unit: 'g',    color: '#ec4899', bg: '#fce7f3' },
            ].map((s) => (
              <div key={s.label} className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .5rem' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: s.color }} />
                </div>
                <div style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text)' }}>{s.val}</div>
                <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>{s.label} ({s.unit})</div>
              </div>
            ))}
          </div>

          {/* Meals */}
          <div className="dash-meals">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.75rem' }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Today's Meals</h2>
              <Link to="/food-log" className="btn btn-outline btn-sm">
                <Plus size={15} /> Full Food Log
              </Link>
            </div>
            {['breakfast', 'lunch', 'dinner', 'snack'].map((meal) => (
              <MealSection key={meal} meal={meal} items={meals[meal] || []} />
            ))}
          </div>

          {/* Bottom row */}
          <div className="dash-bottom">
            <WaterTracker />

            <div className="card">
              <h3 className="section-title">
                <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
                Quick Stats
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.625rem' }}>
                {bmi && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.625rem', background: 'var(--bg-hover)', borderRadius: 8 }}>
                    <span style={{ fontSize: '.875rem', color: 'var(--text-2)' }}>BMI</span>
                    <span style={{ fontWeight: 700, fontSize: '.9375rem' }}>{bmi}</span>
                  </div>
                )}
                {user?.weight && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.625rem', background: 'var(--bg-hover)', borderRadius: 8 }}>
                    <span style={{ fontSize: '.875rem', color: 'var(--text-2)' }}>Current Weight</span>
                    <span style={{ fontWeight: 700, fontSize: '.9375rem' }}>{user.weight} kg</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.625rem', background: 'var(--bg-hover)', borderRadius: 8 }}>
                  <span style={{ fontSize: '.875rem', color: 'var(--text-2)' }}>Goal</span>
                  <span style={{ fontWeight: 700, fontSize: '.9375rem', textTransform: 'capitalize' }}>{user?.goal}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.625rem', background: 'var(--bg-hover)', borderRadius: 8 }}>
                  <span style={{ fontSize: '.875rem', color: 'var(--text-2)' }}>Daily Target</span>
                  <span style={{ fontWeight: 700, fontSize: '.9375rem' }}>{calGoal} kcal</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.625rem', background: 'var(--bg-hover)', borderRadius: 8 }}>
                  <span style={{ fontSize: '.875rem', color: 'var(--text-2)' }}>Calorie Progress</span>
                  <span style={{ fontWeight: 700, fontSize: '.9375rem', color: isOver ? 'var(--danger)' : 'var(--primary)' }}>
                    {getPct(cal, calGoal)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
