export const formatDate = (date) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const formatDateDisplay = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateShort = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const getDayName = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

export const getWeekStart = (date = new Date()) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday
  return formatDate(new Date(d.getFullYear(), d.getMonth(), diff));
};

export const addDays = (dateStr, days) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return formatDate(new Date(y, m - 1, d + days));
};

export const isToday = (dateStr) => {
  return dateStr === formatDate(new Date());
};

export const getPct = (value, goal) => {
  if (!goal || goal === 0) return 0;
  return Math.min(100, Math.round((value / goal) * 100));
};

export const getBMI = (weight, height) => {
  if (!weight || !height) return null;
  const h = height / 100;
  return Math.round((weight / (h * h)) * 10) / 10;
};

export const getBMIInfo = (bmi) => {
  if (!bmi) return { label: 'Unknown', color: '#94a3b8' };
  if (bmi < 18.5) return { label: 'Underweight', color: '#3b82f6' };
  if (bmi < 25)   return { label: 'Normal',      color: '#10b981' };
  if (bmi < 30)   return { label: 'Overweight',  color: '#f59e0b' };
  return              { label: 'Obese',          color: '#ef4444' };
};

export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const mealLabels = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
};

export const mealIcons = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
};

export const categoryColors = {
  grain:     '#f59e0b',
  protein:   '#3b82f6',
  dairy:     '#8b5cf6',
  fruit:     '#f97316',
  vegetable: '#10b981',
  fat:       '#ec4899',
  beverage:  '#06b6d4',
  snack:     '#6366f1',
  other:     '#94a3b8',
};
