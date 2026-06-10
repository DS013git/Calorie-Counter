const express = require('express');
const router = express.Router();
const WaterLog = require('../models/WaterLog');
const auth = require('../middleware/auth');

function getDateRange(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const start = new Date(y, m - 1, d, 0, 0, 0);
  const end   = new Date(y, m - 1, d + 1, 0, 0, 0);
  return { start, end };
}

// GET /api/water?date=
router.get('/', auth, async (req, res) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().split('T')[0];
    const { start, end } = getDateRange(dateStr);

    const log = await WaterLog.findOne({
      userId: req.user.userId,
      date: { $gte: start, $lt: end },
    });

    res.json(log || { date: dateStr, totalAmount: 0, entries: [] });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/water  — add amount for a date
router.post('/', auth, async (req, res) => {
  try {
    const { amount, date } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number' });
    }

    const dateStr = date || new Date().toISOString().split('T')[0];
    const { start, end } = getDateRange(dateStr);

    let log = await WaterLog.findOne({
      userId: req.user.userId,
      date: { $gte: start, $lt: end },
    });

    if (log) {
      log.totalAmount += Number(amount);
      log.entries.push({ time: new Date(), amount: Number(amount) });
    } else {
      const [y, m, d] = dateStr.split('-').map(Number);
      log = new WaterLog({
        userId: req.user.userId,
        date: new Date(y, m - 1, d),
        totalAmount: Number(amount),
        entries: [{ time: new Date(), amount: Number(amount) }],
      });
    }

    await log.save();
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/water/entry/:entryId  — remove a single entry
router.delete('/entry/:entryId', auth, async (req, res) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().split('T')[0];
    const { start, end } = getDateRange(dateStr);

    const log = await WaterLog.findOne({
      userId: req.user.userId,
      date: { $gte: start, $lt: end },
    });

    if (!log) return res.status(404).json({ error: 'Water log not found' });

    const entry = log.entries.id(req.params.entryId);
    if (!entry) return res.status(404).json({ error: 'Entry not found' });

    log.totalAmount = Math.max(0, log.totalAmount - entry.amount);
    entry.deleteOne();
    await log.save();

    res.json(log);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
