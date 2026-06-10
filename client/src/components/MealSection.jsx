import { useState } from 'react';
import { Plus, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useNutrition } from '../context/NutritionContext';
import { mealIcons, mealLabels } from '../utils/helpers';
import FoodSearch from './FoodSearch';

export default function MealSection({ meal, items = [] }) {
  const { refresh } = useNutrition();
  const [open, setOpen]       = useState(true);
  const [showSearch, setShowSearch] = useState(false);

  const totalCal = items.reduce((s, i) => s + i.calories, 0);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/logs/${id}`);
      refresh();
      toast.success('Removed');
    } catch {
      toast.error('Could not remove item');
    }
  };

  return (
    <>
      {showSearch && (
        <FoodSearch defaultMeal={meal} onClose={() => setShowSearch(false)} />
      )}

      <div className="meal-section">
        <div className="meal-header" onClick={() => setOpen(!open)}>
          <div className="meal-header-left">
            <span className="meal-icon">{mealIcons[meal]}</span>
            <span className="meal-name">{mealLabels[meal]}</span>
            {totalCal > 0 && (
              <span className="meal-cal-badge">{totalCal} kcal</span>
            )}
          </div>
          <div className="meal-header-right">
            <span style={{ fontSize: '.8125rem', color: 'var(--text-muted)' }}>
              {items.length} item{items.length !== 1 ? 's' : ''}
            </span>
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>

        {open && (
          <div className="meal-items">
            {items.length === 0 && (
              <div style={{ padding: '.75rem 1rem', fontSize: '.875rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                No foods logged yet
              </div>
            )}

            {items.map((item) => (
              <div key={item._id} className="meal-food-row">
                <div>
                  <div className="meal-food-name">{item.foodItem?.name}</div>
                  <div className="meal-food-qty">{item.quantity}g</div>
                </div>
                <div className="meal-food-macros">
                  <div>
                    <div className="meal-food-cal">{item.calories} kcal</div>
                    <div className="meal-food-macro-detail">
                      <span>P:{item.protein}g</span>
                      <span>C:{item.carbs}g</span>
                      <span>F:{item.fat}g</span>
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon"
                    style={{ color: 'var(--text-muted)' }}
                    onClick={() => handleDelete(item._id)}
                    title="Remove"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}

            <button className="meal-add-btn" onClick={() => setShowSearch(true)}>
              <Plus size={16} /> Add food to {mealLabels[meal]}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
