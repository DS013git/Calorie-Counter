import { useState, useEffect, useRef } from 'react';
import { Search, X, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useNutrition } from '../context/NutritionContext';

const MEALS = [
  { value: 'breakfast', label: '🌅 Breakfast' },
  { value: 'lunch',     label: '☀️ Lunch'     },
  { value: 'dinner',    label: '🌙 Dinner'    },
  { value: 'snack',     label: '🍎 Snacks'    },
];

export default function FoodSearch({ onClose, defaultMeal = 'breakfast' }) {
  const { selectedDate, refresh } = useNutrition();
  const [query, setQuery]         = useState('');
  const [results, setResults]     = useState([]);
  const [selected, setSelected]   = useState(null);
  const [meal, setMeal]           = useState(defaultMeal);
  const [qty, setQty]             = useState(100);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding]       = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await api.get(`/foods/search?q=${encodeURIComponent(query)}`);
        setResults(data);
      } catch { /* noop */ }
      finally { setSearching(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const calcNutrition = (food, grams) => {
    if (!food) return null;
    const ratio = grams / 100;
    return {
      calories: Math.round(food.calories * ratio),
      protein:  Math.round(food.protein  * ratio * 10) / 10,
      carbs:    Math.round(food.carbs    * ratio * 10) / 10,
      fat:      Math.round(food.fat      * ratio * 10) / 10,
    };
  };

  const calc = selected ? calcNutrition(selected, Number(qty)) : null;

  const handleAdd = async () => {
    if (!selected) return toast.error('Please select a food');
    if (!qty || qty <= 0) return toast.error('Enter a valid quantity');
    setAdding(true);
    try {
      await api.post('/logs', {
        foodItemId: selected._id,
        meal,
        quantity: Number(qty),
        date: selectedDate,
      });
      toast.success(`${selected.name} added to ${meal}!`);
      refresh();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add food');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="food-search-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="food-search-modal">
        {/* Header */}
        <div className="food-search-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.75rem' }}>
            <h3>Add Food</h3>
            <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
          </div>
          <div className="food-search-input-wrap">
            <Search size={16} className="food-search-icon" />
            <input
              ref={inputRef}
              className="form-input"
              placeholder="Search foods (e.g. chicken, banana, oats…)"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>
        </div>

        {/* Results */}
        <div className="food-search-results">
          {searching && (
            <div className="food-search-empty">
              <div className="spinner" style={{ margin: '1rem auto' }} />
            </div>
          )}
          {!searching && query && results.length === 0 && (
            <div className="food-search-empty">
              <Search size={32} style={{ margin: '0 auto .5rem', opacity: .3, display: 'block' }} />
              No results for "{query}"
            </div>
          )}
          {!searching && !query && (
            <div className="food-search-empty" style={{ paddingTop: '1.5rem' }}>
              🔍 Start typing to search the food database
            </div>
          )}
          {results.map((food) => (
            <div
              key={food._id}
              className={`food-search-item ${selected?._id === food._id ? 'selected' : ''}`}
              onClick={() => setSelected(food)}
            >
              <div>
                <div className="food-item-name">{food.name}</div>
                <div className="food-item-macro">
                  P: {food.protein}g &nbsp; C: {food.carbs}g &nbsp; F: {food.fat}g &nbsp;/100g
                </div>
              </div>
              <div className="food-item-cal">{food.calories} kcal</div>
            </div>
          ))}
        </div>

        {/* Footer — quantity & add */}
        <div className="food-search-footer">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '0 0 auto', marginBottom: 0 }}>
              <label className="form-label">Meal</label>
              <select className="form-select" value={meal} onChange={(e) => setMeal(e.target.value)} style={{ minWidth: 140 }}>
                {MEALS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ flex: '0 0 auto', marginBottom: 0 }}>
              <label className="form-label">Quantity (g)</label>
              <input
                className="form-input"
                type="number"
                value={qty}
                min="1"
                max="2000"
                onChange={(e) => setQty(e.target.value)}
                style={{ width: 90 }}
              />
            </div>
            {calc && (
              <div style={{ flex: 1, fontSize: '.8125rem', color: 'var(--text-2)' }}>
                <strong style={{ color: 'var(--primary)', fontSize: '1rem' }}>{calc.calories} kcal</strong>
                <br />
                <span>P: {calc.protein}g · C: {calc.carbs}g · F: {calc.fat}g</span>
              </div>
            )}
          </div>
          <div className="food-search-actions">
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={!selected || adding}
            >
              <Plus size={16} />
              {adding ? 'Adding…' : 'Add Food'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
