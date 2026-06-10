const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

function calculateGoals(weight, height, age, gender, activityLevel, goal) {
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else if (gender === 'female') {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 78;
  }
  const multipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
  const tdee = bmr * (multipliers[activityLevel] || 1.55);
  const adjustments = { lose: -500, maintain: 0, gain: 300 };
  const dailyCalorieGoal = Math.max(1200, Math.round(tdee + (adjustments[goal] || 0)));
  const proteinGoal = Math.round(weight * 2.0);
  const fatGoal = Math.round((dailyCalorieGoal * 0.25) / 9);
  const carbGoal = Math.round((dailyCalorieGoal * 0.45) / 4);
  return { dailyCalorieGoal, proteinGoal, carbGoal, fatGoal };
}

// GET /api/profile
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/profile
router.put('/', auth, async (req, res) => {
  try {
    const allowed = ['name', 'age', 'gender', 'height', 'weight', 'activityLevel', 'goal'];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(req.user.userId, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/profile/goals
router.put('/goals', auth, async (req, res) => {
  try {
    const allowed = ['dailyCalorieGoal', 'proteinGoal', 'carbGoal', 'fatGoal', 'waterGoal'];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = Number(req.body[key]);
    });

    const user = await User.findByIdAndUpdate(req.user.userId, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/profile/recalculate — re-calc goals from profile data
router.post('/recalculate', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user.weight || !user.height || !user.age) {
      return res.status(400).json({ error: 'Please complete your profile (age, height, weight) first' });
    }

    const goals = calculateGoals(user.weight, user.height, user.age, user.gender, user.activityLevel, user.goal);
    const updated = await User.findByIdAndUpdate(req.user.userId, goals, { new: true }).select('-password');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
