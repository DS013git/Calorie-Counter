const mongoose = require('mongoose');

const waterLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true },
    totalAmount: { type: Number, default: 0, min: 0 }, // ml
    entries: [
      {
        time: { type: Date, default: Date.now },
        amount: { type: Number, required: true, min: 0 },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('WaterLog', waterLogSchema);
