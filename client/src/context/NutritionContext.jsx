import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { formatDate } from '../utils/helpers';
import { useAuth } from './AuthContext';

const NutritionContext = createContext(null);

export function NutritionProvider({ children }) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [summary, setSummary]           = useState(null);
  const [meals, setMeals]               = useState({ breakfast: [], lunch: [], dinner: [], snack: [] });
  const [water, setWater]               = useState({ totalAmount: 0, entries: [] });
  const [loading, setLoading]           = useState(false);

  const fetchDayData = useCallback(async (date) => {
    if (!user) return;
    setLoading(true);
    try {
      const [summaryRes, logsRes, waterRes] = await Promise.all([
        api.get(`/logs/summary?date=${date}`),
        api.get(`/logs?date=${date}`),
        api.get(`/water?date=${date}`),
      ]);
      setSummary(summaryRes.data);
      setMeals(logsRes.data.meals || { breakfast: [], lunch: [], dinner: [], snack: [] });
      setWater(waterRes.data);
    } catch (err) {
      console.error('Error fetching day data:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchDayData(selectedDate);
  }, [user, selectedDate, fetchDayData]);

  const refresh = useCallback(() => fetchDayData(selectedDate), [fetchDayData, selectedDate]);

  return (
    <NutritionContext.Provider value={{
      selectedDate, setSelectedDate,
      summary, meals, water,
      loading, refresh,
    }}>
      {children}
    </NutritionContext.Provider>
  );
}

export const useNutrition = () => {
  const ctx = useContext(NutritionContext);
  if (!ctx) throw new Error('useNutrition must be used inside <NutritionProvider>');
  return ctx;
};
