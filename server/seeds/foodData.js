const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const FoodItem = require('../models/FoodItem');

// All nutrition values are per 100g unless noted
const foods = [
  // ── PROTEINS ──────────────────────────────────────────────────
  { name: 'Chicken Breast (cooked)', calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Turkey Breast (cooked)', calories: 135, protein: 30.0, carbs: 0.0, fat: 1.0, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Salmon (cooked)', calories: 208, protein: 20.0, carbs: 0.0, fat: 13.0, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Tuna (canned in water)', calories: 116, protein: 26.0, carbs: 0.0, fat: 0.8, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Ground Beef 90% lean', calories: 215, protein: 26.0, carbs: 0.0, fat: 12.0, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Eggs (whole)', calories: 155, protein: 13.0, carbs: 1.1, fat: 11.0, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Egg Whites', calories: 52,  protein: 11.0, carbs: 0.7, fat: 0.2, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Shrimp (cooked)', calories: 99,  protein: 24.0, carbs: 0.2, fat: 0.3, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Tilapia (cooked)', calories: 128, protein: 26.0, carbs: 0.0, fat: 2.7, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Tofu (firm)', calories: 76,  protein: 8.0,  carbs: 1.9, fat: 4.8, fiber: 0.3, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Lentils (cooked)', calories: 116, protein: 9.0,  carbs: 20.0, fat: 0.4, fiber: 8.0, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Black Beans (cooked)', calories: 132, protein: 8.9,  carbs: 24.0, fat: 0.5, fiber: 8.7, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Chickpeas (cooked)', calories: 164, protein: 8.9,  carbs: 27.0, fat: 2.6, fiber: 7.6, servingSize: 100, servingUnit: 'g', category: 'protein' },
  { name: 'Whey Protein Powder', calories: 400, protein: 80.0, carbs: 8.0, fat: 6.0, fiber: 0, servingSize: 30, servingUnit: 'g', category: 'protein' },

  // ── GRAINS / CARBS ────────────────────────────────────────────
  { name: 'Brown Rice (cooked)', calories: 216, protein: 4.5, carbs: 45.0, fat: 1.8, fiber: 3.5, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'White Rice (cooked)', calories: 206, protein: 4.3, carbs: 45.0, fat: 0.4, fiber: 0.6, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'Rolled Oats (dry)', calories: 389, protein: 17.0, carbs: 66.0, fat: 7.0, fiber: 10.6, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'Oatmeal (cooked)', calories: 71,  protein: 2.5,  carbs: 12.0, fat: 1.5, fiber: 1.7, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'Whole Wheat Bread', calories: 247, protein: 13.0, carbs: 41.0, fat: 3.4, fiber: 6.8, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'White Bread', calories: 265, protein: 9.0,  carbs: 49.0, fat: 3.2, fiber: 2.7, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'Quinoa (cooked)', calories: 120, protein: 4.4,  carbs: 21.0, fat: 1.9, fiber: 2.8, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'Pasta (cooked)', calories: 158, protein: 5.8,  carbs: 31.0, fat: 0.9, fiber: 1.8, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'Sweet Potato (baked)', calories: 103, protein: 2.3, carbs: 24.0, fat: 0.1, fiber: 3.8, servingSize: 100, servingUnit: 'g', category: 'grain' },
  { name: 'Corn Tortilla', calories: 218, protein: 5.7, carbs: 46.0, fat: 2.7, fiber: 6.3, servingSize: 100, servingUnit: 'g', category: 'grain' },

  // ── DAIRY ─────────────────────────────────────────────────────
  { name: 'Greek Yogurt (plain, 0%)', calories: 59,  protein: 10.0, carbs: 3.6, fat: 0.4, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'dairy' },
  { name: 'Greek Yogurt (plain, 2%)', calories: 100, protein: 17.0, carbs: 6.0, fat: 0.7, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'dairy' },
  { name: 'Whole Milk', calories: 61,  protein: 3.2,  carbs: 4.8, fat: 3.3, fiber: 0, servingSize: 100, servingUnit: 'ml', category: 'dairy' },
  { name: 'Skim Milk', calories: 34,  protein: 3.4,  carbs: 5.0, fat: 0.1, fiber: 0, servingSize: 100, servingUnit: 'ml', category: 'dairy' },
  { name: 'Cheddar Cheese', calories: 403, protein: 25.0, carbs: 1.3, fat: 33.0, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'dairy' },
  { name: 'Cottage Cheese (low fat)', calories: 98,  protein: 11.0, carbs: 3.4, fat: 4.3, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'dairy' },
  { name: 'Mozzarella', calories: 300, protein: 22.0, carbs: 2.2, fat: 22.0, fiber: 0, servingSize: 100, servingUnit: 'g', category: 'dairy' },

  // ── FRUITS ────────────────────────────────────────────────────
  { name: 'Banana', calories: 89,  protein: 1.1, carbs: 23.0, fat: 0.3, fiber: 2.6, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Apple', calories: 52,  protein: 0.3, carbs: 14.0, fat: 0.2, fiber: 2.4, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Orange', calories: 47,  protein: 0.9, carbs: 12.0, fat: 0.1, fiber: 2.4, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Strawberries', calories: 32,  protein: 0.7, carbs: 7.7, fat: 0.3, fiber: 2.0, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Blueberries', calories: 57,  protein: 0.7, carbs: 14.0, fat: 0.3, fiber: 2.4, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Mango', calories: 60,  protein: 0.8, carbs: 15.0, fat: 0.4, fiber: 1.6, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Avocado', calories: 160, protein: 2.0, carbs: 9.0,  fat: 15.0, fiber: 7.0, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Grapes', calories: 67,  protein: 0.6, carbs: 17.0, fat: 0.4, fiber: 0.9, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Pineapple', calories: 50,  protein: 0.5, carbs: 13.0, fat: 0.1, fiber: 1.4, servingSize: 100, servingUnit: 'g', category: 'fruit' },
  { name: 'Watermelon', calories: 30,  protein: 0.6, carbs: 7.6, fat: 0.2, fiber: 0.4, servingSize: 100, servingUnit: 'g', category: 'fruit' },

  // ── VEGETABLES ────────────────────────────────────────────────
  { name: 'Broccoli (cooked)', calories: 55,  protein: 3.7, carbs: 11.0, fat: 0.6, fiber: 5.1, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Spinach (raw)', calories: 23,  protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Kale (raw)', calories: 50,  protein: 3.3, carbs: 10.0, fat: 0.7, fiber: 2.0, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Carrots (raw)', calories: 41,  protein: 0.9, carbs: 10.0, fat: 0.2, fiber: 2.8, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Bell Pepper (red)', calories: 31,  protein: 1.0, carbs: 7.2, fat: 0.3, fiber: 2.1, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Cucumber', calories: 15,  protein: 0.7, carbs: 3.6, fat: 0.1, fiber: 0.5, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Tomato', calories: 18,  protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Zucchini', calories: 17,  protein: 1.2, carbs: 3.1, fat: 0.3, fiber: 1.0, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Asparagus (cooked)', calories: 22,  protein: 2.4, carbs: 4.1, fat: 0.2, fiber: 2.1, servingSize: 100, servingUnit: 'g', category: 'vegetable' },
  { name: 'Mushrooms (white)', calories: 22,  protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1.0, servingSize: 100, servingUnit: 'g', category: 'vegetable' },

  // ── FATS & NUTS ───────────────────────────────────────────────
  { name: 'Almonds', calories: 579, protein: 21.0, carbs: 22.0, fat: 50.0, fiber: 12.5, servingSize: 100, servingUnit: 'g', category: 'fat' },
  { name: 'Walnuts', calories: 654, protein: 15.0, carbs: 14.0, fat: 65.0, fiber: 6.7, servingSize: 100, servingUnit: 'g', category: 'fat' },
  { name: 'Cashews', calories: 553, protein: 18.0, carbs: 30.0, fat: 44.0, fiber: 3.3, servingSize: 100, servingUnit: 'g', category: 'fat' },
  { name: 'Peanut Butter (natural)', calories: 588, protein: 25.0, carbs: 20.0, fat: 50.0, fiber: 6.0, servingSize: 100, servingUnit: 'g', category: 'fat' },
  { name: 'Olive Oil', calories: 884, protein: 0.0,  carbs: 0.0,  fat: 100.0, fiber: 0, servingSize: 15, servingUnit: 'ml', category: 'fat' },
  { name: 'Chia Seeds', calories: 486, protein: 17.0, carbs: 42.0, fat: 31.0, fiber: 34.0, servingSize: 100, servingUnit: 'g', category: 'fat' },

  // ── SNACKS ────────────────────────────────────────────────────
  { name: 'Dark Chocolate (70–85%)', calories: 600, protein: 7.8, carbs: 46.0, fat: 43.0, fiber: 11.0, servingSize: 100, servingUnit: 'g', category: 'snack' },
  { name: 'Rice Cakes (plain)', calories: 387, protein: 8.0,  carbs: 81.0, fat: 3.0, fiber: 3.0, servingSize: 100, servingUnit: 'g', category: 'snack' },
  { name: 'Granola Bar', calories: 471, protein: 8.0,  carbs: 64.0, fat: 20.0, fiber: 4.3, servingSize: 100, servingUnit: 'g', category: 'snack' },
  { name: 'Hummus', calories: 166, protein: 8.0,  carbs: 14.0, fat: 10.0, fiber: 6.0, servingSize: 100, servingUnit: 'g', category: 'snack' },

  // ── BEVERAGES ─────────────────────────────────────────────────
  { name: 'Orange Juice (fresh)', calories: 45,  protein: 0.7, carbs: 10.0, fat: 0.2, fiber: 0.2, servingSize: 100, servingUnit: 'ml', category: 'beverage' },
  { name: 'Coffee (black, brewed)', calories: 2,   protein: 0.3, carbs: 0.0, fat: 0.0, fiber: 0, servingSize: 100, servingUnit: 'ml', category: 'beverage' },
  { name: 'Green Tea', calories: 1,   protein: 0.0, carbs: 0.2, fat: 0.0, fiber: 0, servingSize: 100, servingUnit: 'ml', category: 'beverage' },
  { name: 'Almond Milk (unsweetened)', calories: 15,  protein: 0.6, carbs: 0.3, fat: 1.2, fiber: 0.3, servingSize: 100, servingUnit: 'ml', category: 'beverage' },
];

async function seed() {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nutrition-counter';

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Remove existing seed data
    const deleted = await FoodItem.deleteMany({ isCustom: false });
    console.log(`🗑  Removed ${deleted.deletedCount} old items`);

    await FoodItem.insertMany(foods);
    console.log(`🌱 Seeded ${foods.length} food items successfully`);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
