const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    age: { type: Number, min: 1, max: 120 },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
    height: { type: Number, min: 50, max: 300 }, // cm
    weight: { type: Number, min: 10, max: 500 }, // kg
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
      default: 'moderate',
    },
    goal: {
      type: String,
      enum: ['lose', 'maintain', 'gain'],
      default: 'maintain',
    },
    dailyCalorieGoal: { type: Number, default: 2000 },
    proteinGoal: { type: Number, default: 50 },  // grams
    carbGoal: { type: Number, default: 250 },    // grams
    fatGoal: { type: Number, default: 65 },      // grams
    waterGoal: { type: Number, default: 2500 },  // ml
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
