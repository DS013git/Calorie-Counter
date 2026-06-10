const express = require('express');
const router = express.Router();
const WeightEntry = require('../models/WeightEntry');
const auth = require('../middleware/auth');

// GET /api/weight  — get all entries (last 90)
router.get('/', auth, async (req, res) => {
  try {
    const entries = await WeightEntry.find({ userId: req.user.userId })
      .sort({ date: -1 })
      .limit(90);
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/weight
router.post('/', auth, async (req, res) => {
  try {
    const { weight, unit, date, notes } = req.body;

    if (!weight || Number(weight) <= 0) {
      return res.status(400).json({ error: 'Valid weight is required' });
    }

    const entry = new WeightEntry({
      userId: req.user.userId,
      weight: Number(weight),
      unit: unit || 'kg',
      date: date ? new Date(date) : new Date(),
      notes,
    });

    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/weight/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const entry = await WeightEntry.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    await entry.deleteOne();
    res.json({ message: 'Weight entry deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
