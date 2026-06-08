import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Recipe from './models/Recipe.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Helper to generate a smart tip based on instruction
function getSmartTip(text, index) {
  text = text.toLowerCase();
  if (text.includes('fry') || text.includes('sauté')) return 'Use medium heat to avoid burning and ensure even cooking.';
  if (text.includes('boil') || text.includes('simmer')) return 'Keep the lid partially closed to retain moisture and speed up cooking.';
  if (text.includes('salt') || text.includes('spice')) return 'Taste and adjust seasonings at this stage for the best flavor balance.';
  if (text.includes('oil') || text.includes('ghee')) return 'Wait for the oil to shimmer before adding ingredients for better texture.';
  if (text.includes('knead') || text.includes('dough')) return 'Let the dough rest for 15-20 minutes to make it more pliable.';
  if (text.includes('marinate')) return 'Longer marination helps the flavors penetrate deeper into the protein.';
  if (index === 0) return 'Gather all your ingredients before starting to ensure a smooth cooking flow.';
  return 'Follow the timing closely to achieve the perfect texture.';
}

// Helper to generate an expected result based on instruction
function getExpectedResult(text) {
  text = text.toLowerCase();
  if (text.includes('onion')) return 'Onions should be translucent or golden brown.';
  if (text.includes('tomato')) return 'Tomatoes should be soft and pulpy, with oil separating.';
  if (text.includes('boil')) return 'Water should be bubbling steadily.';
  if (text.includes('fry')) return 'Ingredient should have a light golden crust.';
  if (text.includes('dough')) return 'Dough should be smooth and non-sticky.';
  if (text.includes('mix')) return 'A uniform mixture with no dry pockets.';
  return 'The mixture should look well-combined and aromatic.';
}

// Transformation function: MongoDB -> Frontend Recipe
function transformRecipe(doc) {
  const prepTime = Math.min(10, Math.floor(doc.time * 0.2) || 5);
  const cookTime = (doc.time || 20) - prepTime;

  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description || doc.name,
    image: doc.image || '',
    cuisine: doc.cuisine || 'Indian',
    mealType: doc.mealType || 'lunch',
    diet: doc.diet || (doc.tags?.includes('vegetarian') ? 'veg' : 'non-veg'),
    difficulty: (doc.difficulty || 'beginner').toLowerCase(),
    prepTime: prepTime,
    cookTime: cookTime,
    servings: doc.servings || 2,
    calories: doc.calories || 300,
    protein: doc.nutrition?.protein || doc.protein || 10,
    tags: doc.tags || ['indian'],
    ingredients: (doc.ingredients || []).map(ing => (
      typeof ing === 'string' 
        ? { name: ing, quantity: 'as needed' } 
        : { name: ing.name, quantity: ing.quantity || 'as needed', optional: ing.optional || false }
    )),
    steps: (doc.steps || []).map((step, idx) => {
      const instruction = step.text || step.instruction || (typeof step === 'string' ? step : '');
      return {
        id: idx + 1,
        instruction: instruction,
        duration: step.time || step.duration || 60,
        tip: step.tip || getSmartTip(instruction, idx),
        expectedResult: step.stage || step.expectedResult || getExpectedResult(instruction)
      };
    }),
    rating: doc.rating || (4.5 + Math.random() * 0.4).toFixed(1),
    reviews: doc.reviews || Math.floor(Math.random() * 150) + 50,
    successScore: doc.successScore || 95,
    regionSpecific: doc.regionSpecific || doc.cuisine || 'Pan-Indian',
    isAIGenerated: doc.isAIGenerated || false
  };
}

// Routes

// 1. Get all recipes with filtering
app.get('/api/recipes', async (req, res) => {
  try {
    const { region, diet, mealType, difficulty, search } = req.query;
    let query = {};

    if (region && region !== 'any') {
      query.$or = [
        { regionSpecific: new RegExp(region, 'i') },
        { cuisine: new RegExp(region, 'i') }
      ];
    }
    if (diet && diet !== 'any') query.diet = diet;
    if (mealType && mealType !== 'any') query.mealType = mealType;
    if (difficulty && difficulty !== 'any') query.difficulty = new RegExp(difficulty, 'i');
    
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { cuisine: new RegExp(search, 'i') }
      ];
    }

    const docs = await Recipe.find(query).sort({ rating: -1 }).lean();
    const recipes = docs.map(transformRecipe);
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Get recipe by ID
app.get('/api/recipes/:id', async (req, res) => {
  try {
    const doc = await Recipe.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ message: 'Recipe not found' });
    res.json(transformRecipe(doc));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Search recipes by ingredients (for matching)
app.post('/api/recipes/match', async (req, res) => {
  try {
    const { ingredients } = req.body;
    if (!ingredients || !ingredients.length) {
      return res.json([]);
    }

    // Find recipes where any of the ingredients match (partial string match)
    const docs = await Recipe.find({
      $or: [
        { 'ingredients.name': { $in: ingredients.map(ing => new RegExp(ing, 'i')) } },
        { ingredients: { $in: ingredients.map(ing => new RegExp(ing, 'i')) } }
      ]
    }).lean();

    res.json(docs.map(transformRecipe));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
