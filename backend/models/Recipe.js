import mongoose from 'mongoose';

const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: String, required: true },
  optional: { type: Boolean, default: false }
}, { _id: false });

const stepSchema = new mongoose.Schema({
  id: { type: Number, required: true },
  instruction: { type: String, required: true },
  duration: { type: Number },
  tip: { type: String },
  expectedResult: { type: String },
  imageHint: { type: String },
  temperature: { type: String },
  validationKeywords: [{ type: String }]
}, { _id: false });

const recipeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  image: { type: String },
  description: { type: String, required: true },
  cuisine: { type: String, required: true },
  mealType: { type: String, required: true },
  diet: { type: String, required: true },
  difficulty: { type: String, required: true },
  prepTime: { type: Number, required: true },
  cookTime: { type: Number, required: true },
  servings: { type: Number, required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  tags: [{ type: String }],
  ingredients: [ingredientSchema],
  steps: [stepSchema],
  rating: { type: Number, required: true },
  reviews: { type: Number, required: true },
  isAIGenerated: { type: Boolean, default: false },
  successScore: { type: Number },
  regionSpecific: { type: String },
  isFavorite: { type: Boolean, default: false },
  budget: { type: String }
}, { strict: true, timestamps: true });

// Index for basic searching if needed
recipeSchema.index({ name: 'text', description: 'text', cuisine: 'text' });

const Recipe = mongoose.model('Recipe', recipeSchema);
export default Recipe;
