const mongoose = require('mongoose');

const weightEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true },
    weight: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' },
    notes: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeightEntry', weightEntrySchema);
