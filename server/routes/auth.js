const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Mifflin-St Jeor BMR + TDEE + macro targets
function calculateGoals(weight, height, age, gender, activityLevel, goal) {
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else if (gender === 'female') {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 78;
  }

  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  const tdee = bmr * (multipliers[activityLevel] || 1.55);

  const adjustments = { lose: -500, maintain: 0, gain: 300 };
  const dailyCalorieGoal = Math.max(1200, Math.round(tdee + (adjustments[goal] || 0)));

  const proteinGoal = Math.round(weight * 2.0);
  const fatGoal = Math.round((dailyCalorieGoal * 0.25) / 9);
  const carbGoal = Math.round((dailyCalorieGoal * 0.45) / 4);

  return { dailyCalorieGoal, proteinGoal, carbGoal, fatGoal };
}

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, password, age, gender, height, weight, activityLevel, goal } = req.body;

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ error: 'An account with that email already exists' });
      }

      let nutritionGoals = { dailyCalorieGoal: 2000, proteinGoal: 100, carbGoal: 225, fatGoal: 55 };
      if (age && height && weight) {
        nutritionGoals = calculateGoals(
          Number(weight),
          Number(height),
          Number(age),
          gender || 'other',
          activityLevel || 'moderate',
          goal || 'maintain'
        );
      }

      const user = new User({
        name,
        email,
        password,
        age: age ? Number(age) : undefined,
        gender: gender || 'other',
        height: height ? Number(height) : undefined,
        weight: weight ? Number(weight) : undefined,
        activityLevel: activityLevel || 'moderate',
        goal: goal || 'maintain',
        ...nutritionGoals,
      });

      await user.save();

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      const userObj = user.toObject();
      delete userObj.password;

      res.status(201).json({ token, user: userObj });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error during registration' });
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: 'Invalid email or password' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      const userObj = user.toObject();
      delete userObj.password;

      res.json({ token, user: userObj });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error during login' });
    }
  }
);

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
