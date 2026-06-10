import { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, Plus } from 'lucide-react';
import { useNutrition } from '../context/NutritionContext';
import { useAuth } from '../context/AuthContext';
import { formatDateDisplay, formatDate, addDays, isToday, getPct } from '../utils/helpers';
import MealSection from '../components/MealSection';
import FoodSearch from '../components/FoodSearch';

export default function FoodLog() {
  const { user } = useAuth();
  const { selectedDate, setSelectedDate, meals, summary, loading } = useNutrition();
  const [showSearch, setShowSearch] = useState(false);

  const goTo = (d) => setSelectedDate(d);
  const prev = () => goTo(addDays(selectedDate, -1));
  const next = () => goTo(addDays(selectedDate, 1));
  const toToday = () => goTo(formatDate(new Date()));

  const cal    = summary?.totalCalories || 0;
  const calGoal = user?.dailyCalorieGoal || 2000;

  return (
    <div className="fade-in">
      {showSearch && <FoodSearch onClose={() => setShowSearch(false)} />}

      {/* Header */}
      <div className="foodlog-header">
        <div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 700 }}>Food Log</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.875rem', marginTop: '.125rem' }}>
            {formatDateDisplay(selectedDate)}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap' }}>
          {/* Date nav */}
          <div className="date-nav">
            <button onClick={prev} aria-label="Previous day"><ChevronLeft size={16} /></button>
            <input
              className="date-input"
              type="date"
              value={selectedDate}
              onChange={(e) => goTo(e.target.value)}
            />
            <button onClick={next} aria-label="Next day"><ChevronRight size={16} /></button>
          </div>

          {!isToday(selectedDate) && (
            <button className="btn btn-secondary btn-sm" onClick={toToday}>Today</button>
          )}

          <button className="btn btn-primary btn-sm" onClick={() => setShowSearch(true)}>
            <Plus size={15} /> Add Food
          </button>
        </div>
      </div>

      {/* Daily summary bar */}
      {!loading && summary && (
        <div className="card" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Calories</div>
            <div style={{ fontSize: '1.375rem', fontWeight: 700, color: cal > calGoal ? 'var(--danger)' : 'var(--text)' }}>{cal} / {calGoal}</div>
          </div>
          <div style={{ flex: 1, minWidth: 120 }}>
            <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${getPct(cal, calGoal)}%`, background: cal > calGoal ? 'var(--danger)' : 'var(--primary)', borderRadius: 4, transition: 'width .5s' }} />
            </div>
            <div style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginTop: '.25rem' }}>{getPct(cal, calGoal)}% of daily goal</div>
          </div>
          {[
            { label: 'Protein', val: summary.totalProtein, goal: user?.proteinGoal, color: '#3b82f6' },
            { label: 'Carbs',   val: summary.totalCarbs,   goal: user?.carbGoal,    color: '#f59e0b' },
            { label: 'Fat',     val: summary.totalFat,     goal: user?.fatGoal,     color: '#ec4899' },
          ].map((m) => (
            <div key={m.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '.75rem', color: 'var(--text-muted)', marginBottom: '.25rem' }}>{m.label}</div>
              <div style={{ fontWeight: 700, color: m.color }}>{m.val}g</div>
              <div style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>/ {m.goal}g</div>
            </div>
          ))}
        </div>
      )}

      {/* Meal sections */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem' }} />
          Loading food log…
        </div>
      ) : (
        <div>
          {['breakfast', 'lunch', 'dinner', 'snack'].map((meal) => (
            <MealSection key={meal} meal={meal} items={meals[meal] || []} />
          ))}
        </div>
      )}
    </div>
  );
}
