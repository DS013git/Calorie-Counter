const express = require('express');
const router = express.Router();
const FoodLog = require('../models/FoodLog');
const FoodItem = require('../models/FoodItem');
const auth = require('../middleware/auth');

function getDateRange(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const start = new Date(y, m - 1, d, 0, 0, 0);
  const end = new Date(y, m - 1, d + 1, 0, 0, 0);
  return { start, end };
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// GET /api/logs/summary?date=
router.get('/summary', auth, async (req, res) => {
  try {
    const dateStr = req.query.date || todayStr();
    const { start, end } = getDateRange(dateStr);

    const logs = await FoodLog.find({
      userId: req.user.userId,
      date: { $gte: start, $lt: end },
    });

    const summary = {
      date: dateStr,
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
      totalFiber: 0,
      mealBreakdown: {
        breakfast: { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 },
        lunch:     { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 },
        dinner:    { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 },
        snack:     { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 },
      },
    };

    logs.forEach((log) => {
      summary.totalCalories += log.calories;
      summary.totalProtein  += log.protein;
      summary.totalCarbs    += log.carbs;
      summary.totalFat      += log.fat;
      summary.totalFiber    += log.fiber || 0;

      const mb = summary.mealBreakdown[log.meal];
      if (mb) {
        mb.calories += log.calories;
        mb.protein  += log.protein;
        mb.carbs    += log.carbs;
        mb.fat      += log.fat;
        mb.count    += 1;
      }
    });

    summary.totalCalories = Math.round(summary.totalCalories);
    summary.totalProtein  = Math.round(summary.totalProtein * 10) / 10;
    summary.totalCarbs    = Math.round(summary.totalCarbs * 10) / 10;
    summary.totalFat      = Math.round(summary.totalFat * 10) / 10;
    summary.totalFiber    = Math.round(summary.totalFiber * 10) / 10;

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/logs/weekly?startDate=
router.get('/weekly', auth, async (req, res) => {
  try {
    const startStr = req.query.startDate || todayStr();
    const [sy, sm, sd] = startStr.split('-').map(Number);
    const weekData = [];

    for (let i = 0; i < 7; i++) {
      const current = new Date(sy, sm - 1, sd + i);
      const dateStr = current.toISOString().split('T')[0];
      const { start, end } = getDateRange(dateStr);

      const logs = await FoodLog.find({
        userId: req.user.userId,
        date: { $gte: start, $lt: end },
      });

      const day = { date: dateStr, calories: 0, protein: 0, carbs: 0, fat: 0 };
      logs.forEach((l) => {
        day.calories += l.calories;
        day.protein  += l.protein;
        day.carbs    += l.carbs;
        day.fat      += l.fat;
      });
      day.calories = Math.round(day.calories);
      day.protein  = Math.round(day.protein * 10) / 10;
      day.carbs    = Math.round(day.carbs * 10) / 10;
      day.fat      = Math.round(day.fat * 10) / 10;

      weekData.push(day);
    }

    res.json(weekData);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/logs?date=
router.get('/', auth, async (req, res) => {
  try {
    const dateStr = req.query.date || todayStr();
    const { start, end } = getDateRange(dateStr);

    const logs = await FoodLog.find({
      userId: req.user.userId,
      date: { $gte: start, $lt: end },
    }).sort({ createdAt: 1 });

    const meals = { breakfast: [], lunch: [], dinner: [], snack: [] };
    logs.forEach((log) => {
      if (meals[log.meal]) meals[log.meal].push(log);
    });

    res.json({ date: dateStr, meals, logs });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/logs
router.post('/', auth, async (req, res) => {
  try {
    const { foodItemId, meal, quantity, date } = req.body;

    if (!foodItemId || !meal || !quantity) {
      return res.status(400).json({ error: 'foodItemId, meal, and quantity are required' });
    }

    const food = await FoodItem.findById(foodItemId);
    if (!food) return res.status(404).json({ error: 'Food item not found' });

    const ratio = Number(quantity) / 100;
    const entry = new FoodLog({
      userId: req.user.userId,
      date: date ? new Date(date) : new Date(),
      meal,
      foodItem: { _id: food._id, name: food.name, servingSize: food.servingSize, servingUnit: food.servingUnit },
      quantity: Number(quantity),
      calories: Math.round(food.calories * ratio),
      protein:  Math.round(food.protein * ratio * 10) / 10,
      carbs:    Math.round(food.carbs * ratio * 10) / 10,
      fat:      Math.round(food.fat * ratio * 10) / 10,
      fiber:    Math.round((food.fiber || 0) * ratio * 10) / 10,
    });

    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/logs/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const log = await FoodLog.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!log) return res.status(404).json({ error: 'Log entry not found' });
    await log.deleteOne();
    res.json({ message: 'Log entry removed' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
