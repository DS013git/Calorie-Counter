const express = require('express');
const router = express.Router();
const FoodItem = require('../models/FoodItem');
const auth = require('../middleware/auth');

// GET /api/foods/search?q=
router.get('/search', auth, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 1) return res.json([]);

    const foods = await FoodItem.find({
      $and: [
        { name: { $regex: q.trim(), $options: 'i' } },
        {
          $or: [
            { isCustom: false },
            { isCustom: true, userId: req.user.userId },
          ],
        },
      ],
    }).limit(20);

    res.json(foods);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/foods
router.get('/', auth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 50);
    const skip = (page - 1) * limit;

    const query = {
      $or: [{ isCustom: false }, { isCustom: true, userId: req.user.userId }],
    };

    const [foods, total] = await Promise.all([
      FoodItem.find(query).skip(skip).limit(limit).sort({ name: 1 }),
      FoodItem.countDocuments(query),
    ]);

    res.json({ foods, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/foods  — create custom food
router.post('/', auth, async (req, res) => {
  try {
    const { name, brand, calories, protein, carbs, fat, fiber, servingSize, servingUnit, category } = req.body;

    if (!name || calories === undefined) {
      return res.status(400).json({ error: 'Name and calories are required' });
    }

    const food = new FoodItem({
      name,
      brand,
      calories: Number(calories),
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      fiber: Number(fiber) || 0,
      servingSize: Number(servingSize) || 100,
      servingUnit: servingUnit || 'g',
      category: category || 'other',
      isCustom: true,
      userId: req.user.userId,
    });

    await food.save();
    res.status(201).json(food);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
