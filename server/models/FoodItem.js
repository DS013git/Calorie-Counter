const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, trim: true },
    // Macros are per 100g / 100ml
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, default: 0, min: 0 },
    carbs: { type: Number, default: 0, min: 0 },
    fat: { type: Number, default: 0, min: 0 },
    fiber: { type: Number, default: 0, min: 0 },
    // Default serving info
    servingSize: { type: Number, default: 100 },
    servingUnit: { type: String, default: 'g' },
    category: {
      type: String,
      enum: ['grain', 'protein', 'dairy', 'fruit', 'vegetable', 'fat', 'beverage', 'snack', 'other'],
      default: 'other',
    },
    isCustom: { type: Boolean, default: false },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

foodItemSchema.index({ name: 'text', brand: 'text' });

module.exports = mongoose.model('FoodItem', foodItemSchema);
