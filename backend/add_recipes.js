import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const NEW_RECIPES = [
  {
    name: 'Classic Samosa',
    description: 'Crispy, golden pastry triangles stuffed with a spicy potato and pea filling. The ultimate Indian snack.',
    cuisine: 'North Indian',
    mealType: 'snack',
    diet: 'veg',
    difficulty: 'intermediate',
    prepTime: 30,
    cookTime: 20,
    servings: 6,
    calories: 180,
    protein: 4,
    tags: ['snack', 'fried', 'classic', 'party'],
    regionSpecific: 'Pan-Indian',
    ingredients: [
      { name: 'Maida (Flour)', quantity: '2 cups' },
      { name: 'Potatoes', quantity: '3 large, boiled' },
      { name: 'Green Peas', quantity: '1/2 cup' },
      { name: 'Samosa Masala', quantity: '1 tbsp' },
      { name: 'Ajwain Seeds', quantity: '1/2 tsp' }
    ],
    steps: [
      { id: 1, instruction: 'Make a stiff dough with maida, ajwain, salt, and oil. Rest for 30 mins.', duration: 1800, tip: 'Stiff dough makes the samosas crispier.', expectedResult: 'Firm and smooth dough.' },
      { id: 2, instruction: 'Sauté mashed potatoes, peas, and spices for the filling. Let it cool.', duration: 600, tip: 'Add a little amchur (mango powder) for tanginess.', expectedResult: 'Spicy potato filling.' },
      { id: 3, instruction: 'Divide dough into balls. Roll into ovals, cut in half, and fold into cones.', duration: 600, tip: 'Seal the edges with a little water.', expectedResult: 'Perfect cone shape.' },
      { id: 4, instruction: 'Stuff with filling and seal tightly. Deep fry on low heat until golden brown.', duration: 900, tip: 'Low heat frying prevents bubbles and ensures crispiness.', expectedResult: 'Golden brown crispy samosas.' }
    ]
  },
  {
    name: 'Pav Bhaji',
    description: 'A spicy blend of mashed vegetables in a tomato gravy, served with buttered bread rolls (pav).',
    cuisine: 'Maharashtrian',
    mealType: 'lunch',
    diet: 'veg',
    difficulty: 'intermediate',
    prepTime: 15,
    cookTime: 30,
    servings: 4,
    calories: 420,
    protein: 10,
    tags: ['street-food', 'mumbai', 'spicy', 'buttery'],
    regionSpecific: 'Mumbai',
    ingredients: [
      { name: 'Potatoes', quantity: '3' },
      { name: 'Cauliflower', quantity: '1 cup' },
      { name: 'Butter', quantity: '100g' },
      { name: 'Pav Bhaji Masala', quantity: '3 tbsp' },
      { name: 'Pav (Bread rolls)', quantity: '8' }
    ],
    steps: [
      { id: 1, instruction: 'Boil and mash potatoes, cauliflower, peas, and carrots.', duration: 1200, tip: 'Mash them until they are completely smooth.', expectedResult: 'Smooth vegetable mash.' },
      { id: 2, instruction: 'In a large flat pan (tawa), sauté onions, ginger-garlic paste, and capsicum in lots of butter.', duration: 600, tip: 'Don\'t be shy with the butter; it\'s the soul of pav bhaji!', expectedResult: 'Aromatic buttery base.' },
      { id: 3, instruction: 'Add pav bhaji masala, chili powder, and the mashed vegetables. Mix well.', duration: 600, tip: 'Use a masher while cooking to blend everything together.', expectedResult: 'Thick, red, spicy gravy.' },
      { id: 4, instruction: 'Slice pav and toast on a hot tawa with butter. Serve hot with lemon and onions.', duration: 180, tip: 'Add a dollop of butter on top of the bhaji just before serving.', expectedResult: 'Buttery pav and steaming bhaji.' }
    ]
  },
  {
    name: 'Palak Paneer',
    description: 'Soft paneer cubes in a smooth, vibrant green spinach sauce. Healthy and delicious.',
    cuisine: 'North Indian',
    mealType: 'dinner',
    diet: 'veg',
    difficulty: 'beginner',
    prepTime: 20,
    cookTime: 20,
    servings: 3,
    calories: 320,
    protein: 16,
    tags: ['healthy', 'spinach', 'classic', 'vegetarian'],
    regionSpecific: 'North Indian',
    ingredients: [
      { name: 'Spinach (Palak)', quantity: '500g' },
      { name: 'Paneer', quantity: '250g' },
      { name: 'Garlic', quantity: '6 cloves, chopped' },
      { name: 'Ginger-Garlic Paste', quantity: '1 tbsp' },
      { name: 'Fresh Cream', quantity: '2 tbsp' }
    ],
    steps: [
      { id: 1, instruction: 'Blanch spinach in boiling water for 2 mins, then plunge into ice-cold water.', duration: 300, tip: 'Cold water helps retain the bright green color.', expectedResult: 'Soft, bright green spinach.' },
      { id: 2, instruction: 'Grind the blanched spinach into a smooth puree.', duration: 120, tip: 'Don\'t over-grind; a little texture is fine.', expectedResult: 'Vibrant green puree.' },
      { id: 3, instruction: 'Sauté garlic, onions, and ginger-garlic paste. Add spinach puree and spices.', duration: 600, tip: 'Garlic is the star flavor here; don\'t skimp on it.', expectedResult: 'Aromatic green gravy.' },
      { id: 4, instruction: 'Add paneer cubes and cream. Simmer for 5 minutes.', duration: 300, tip: 'You can lightly fry the paneer first if you prefer.', expectedResult: 'Creamy Palak Paneer.' }
    ]
  },
  {
    name: 'Masala Dosa',
    description: 'Crispy rice crepe filled with a savory potato masala. A South Indian favorite.',
    cuisine: 'South Indian',
    mealType: 'breakfast',
    diet: 'veg',
    difficulty: 'intermediate',
    prepTime: 20,
    cookTime: 10,
    servings: 2,
    calories: 350,
    protein: 8,
    tags: ['classic', 'crispy', 'popular', 'breakfast'],
    regionSpecific: 'Karnataka/Tamil Nadu',
    ingredients: [
      { name: 'Dosa Batter', quantity: '2 cups, fermented' },
      { name: 'Potatoes', quantity: '2 large, boiled' },
      { name: 'Onion', quantity: '1 large' },
      { name: 'Mustard Seeds', quantity: '1 tsp' },
      { name: 'Curry Leaves', quantity: 'a few' }
    ],
    steps: [
      { id: 1, instruction: 'Make the potato masala: Sauté onions, mustard seeds, curry leaves, and turmeric. Mix with mashed potatoes.', duration: 600, tip: 'Add a little water to make the masala slightly moist.', expectedResult: 'Yellow potato filling.' },
      { id: 2, instruction: 'Heat a dosa tawa and pour a ladle of batter. Spread in a thin circle.', duration: 60, tip: 'Start from the center and move outwards quickly.', expectedResult: 'Thin even crepe.' },
      { id: 3, instruction: 'Drizzle oil or ghee around the edges. Cook until golden and crispy.', duration: 180, tip: 'Wait for the edges to lift slightly before checking.', expectedResult: 'Crispy brown base.' },
      { id: 4, instruction: 'Place potato masala in the center and fold the dosa. Serve with chutney and sambar.', duration: 60, tip: 'Serve immediately to enjoy the crispiness.', expectedResult: 'Perfect Masala Dosa.' }
    ]
  },
  {
    name: 'Chicken Tikka Masala',
    description: 'Grilled chicken chunks in a rich, creamy, and spicy orange tomato gravy.',
    cuisine: 'Mughlai',
    mealType: 'dinner',
    diet: 'non-veg',
    difficulty: 'advanced',
    prepTime: 30,
    cookTime: 40,
    servings: 4,
    calories: 520,
    protein: 30,
    tags: ['global-favorite', 'creamy', 'spicy', 'classic'],
    regionSpecific: 'Pan-Indian',
    ingredients: [
      { name: 'Chicken Breast', quantity: '500g' },
      { name: 'Yogurt', quantity: '1/2 cup' },
      { name: 'Tomato Puree', quantity: '2 cups' },
      { name: 'Heavy Cream', quantity: '1/4 cup' },
      { name: 'Tandoori Masala', quantity: '2 tbsp' }
    ],
    steps: [
      { id: 1, instruction: 'Marinate chicken with yogurt and tandoori spices. Grill until charred and cooked.', duration: 1200, tip: 'If you don\'t have a grill, use a hot pan to get a char.', expectedResult: 'Smoky grilled chicken pieces.' },
      { id: 2, instruction: 'Prepare the gravy: Sauté onions and ginger-garlic. Add tomato puree and spices.', duration: 900, tip: 'Cook the sauce until it turns a deep red.', expectedResult: 'Thick spicy gravy.' },
      { id: 3, instruction: 'Add grilled chicken and cream to the gravy. Simmer for 10 minutes.', duration: 600, tip: 'Add a pinch of honey to balance the spices.', expectedResult: 'Rich orange-red gravy.' },
      { id: 4, instruction: 'Garnish with coriander and serve with garlic naan.', duration: 60, tip: 'A squeeze of lemon at the end brightens the flavor.', expectedResult: 'Restaurant-style Tikka Masala.' }
    ]
  }
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

async function appendRecipes() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected.');

    const collection = mongoose.connection.db.collection('recipes');
    
    console.log(`🌱 Appending ${NEW_RECIPES.length} new high-quality recipes...`);
    
    const recipesToInsert = NEW_RECIPES.map((r, i) => ({
      ...r,
      id: `live_new_${i + 1}`,
      isAIGenerated: false,
      createdAt: new Date(),
      rating: (4.6 + Math.random() * 0.3).toFixed(1),
      reviews: Math.floor(Math.random() * 800) + 400,
      successScore: 88 + Math.floor(Math.random() * 10)
    }));

    await collection.insertMany(recipesToInsert);
    
    console.log('✨ Batch of 5 Recipes Added Successfully!');
    await mongoose.disconnect();
  } catch (err) {
    console.error('💥 Error:', err);
  }
}

appendRecipes();
