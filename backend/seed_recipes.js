import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const FULL_RECIPES = [
  {
    name: 'Pesarattu (Green Gram Dosa)',
    description: 'A healthy and protein-rich Andhra breakfast crepe made with whole green gram (moong dal).',
    cuisine: 'Andhra',
    mealType: 'breakfast',
    diet: 'veg',
    difficulty: 'intermediate',
    prepTime: 20,
    cookTime: 15,
    servings: 2,
    calories: 280,
    protein: 14,
    tags: ['healthy', 'andhra', 'high-protein', 'breakfast'],
    regionSpecific: 'Andhra Pradesh',
    ingredients: [
      { name: 'Whole Green Gram', quantity: '1 cup' },
      { name: 'Rice', quantity: '2 tbsp' },
      { name: 'Green Chilies', quantity: '3' },
      { name: 'Ginger', quantity: '1 inch' },
      { name: 'Onion', quantity: '1 medium' }
    ],
    steps: [
      { id: 1, instruction: 'Soak green gram and rice for 6 hours.', duration: 21600, tip: 'Add a pinch of fenugreek for better fermentation.', expectedResult: 'Grains are swollen.' },
      { id: 2, instruction: 'Grind with ginger and chilies into a smooth batter.', duration: 300, tip: 'Keep the batter slightly thick.', expectedResult: 'Green smooth batter.' },
      { id: 3, instruction: 'Spread thin on a hot tawa in circular motion.', duration: 120, tip: 'Use ghee for a better aroma.', expectedResult: 'Thin crepe covering the pan.' },
      { id: 4, instruction: 'Sprinkle chopped onions and green chilies.', duration: 60, tip: 'Press onions slightly into the batter.', expectedResult: 'Onions sticking to the top.' },
      { id: 5, instruction: 'Cook until edges are brown and crispy.', duration: 180, tip: 'Don\'t flip if you want it extra crispy.', expectedResult: 'Golden brown crispy edges.' },
      { id: 6, instruction: 'Serve hot with ginger chutney.', duration: 30, tip: 'Allam Pachadi is the best pairing!', expectedResult: 'Perfect Pesarattu ready.' }
    ]
  },
  {
    name: 'Dal Tadka',
    description: 'Creamy yellow lentils tempered with ghee, cumin, and garlic.',
    cuisine: 'North Indian',
    mealType: 'lunch',
    diet: 'veg',
    difficulty: 'beginner',
    prepTime: 10,
    cookTime: 25,
    servings: 3,
    calories: 310,
    protein: 16,
    tags: ['comfort', 'protein', 'classic'],
    regionSpecific: 'North Indian',
    ingredients: [
      { name: 'Toor Dal', quantity: '1 cup' },
      { name: 'Ghee', quantity: '2 tbsp' },
      { name: 'Garlic', quantity: '4 cloves' },
      { name: 'Cumin Seeds', quantity: '1 tsp' },
      { name: 'Dried Red Chilies', quantity: '2' }
    ],
    steps: [
      { id: 1, instruction: 'Pressure cook dal with turmeric and salt until soft.', duration: 900, tip: 'Don\'t overcook to maintain some texture.', expectedResult: 'Soft, yellow mashed dal.' },
      { id: 2, instruction: 'Heat ghee in a small pan for tadka.', duration: 60, tip: 'Ghee provides the best flavor.', expectedResult: 'Hot shimmering ghee.' },
      { id: 3, instruction: 'Add cumin, garlic, and red chilies. Fry until garlic is golden.', duration: 120, tip: 'Be careful not to burn the garlic.', expectedResult: 'Golden garlic and spluttering cumin.' },
      { id: 4, instruction: 'Pour the sizzling tadka over the dal and cover immediately.', duration: 30, tip: 'Covering traps the smoky aroma.', expectedResult: 'Smoky, aromatic dal.' },
      { id: 5, instruction: 'Garnish with coriander and serve hot.', duration: 30, tip: 'Serve with steamed basmati rice.', expectedResult: 'Restaurant style Dal Tadka.' }
    ]
  },
  {
    name: 'Chicken Biryani',
    description: 'Fragrant basmati rice layered with spicy marinated chicken.',
    cuisine: 'Mughlai',
    mealType: 'lunch',
    diet: 'non-veg',
    difficulty: 'advanced',
    prepTime: 40,
    cookTime: 60,
    servings: 4,
    calories: 580,
    protein: 34,
    tags: ['special', 'biryani', 'festive'],
    regionSpecific: 'Hyderabadi',
    ingredients: [
      { name: 'Basmati Rice', quantity: '2 cups' },
      { name: 'Chicken', quantity: '500g' },
      { name: 'Yogurt', quantity: '1 cup' },
      { name: 'Fried Onions', quantity: '1 cup' },
      { name: 'Biryani Masala', quantity: '2 tbsp' }
    ],
    steps: [
      { id: 1, instruction: 'Marinate chicken with yogurt and spices for 1 hour.', duration: 3600, tip: 'Overnight marination is even better.', expectedResult: 'Chicken coated in thick spice mix.' },
      { id: 2, instruction: 'Cook rice until 70% done with whole spices.', duration: 600, tip: 'Rice should still have a bite.', expectedResult: 'Long firm rice grains.' },
      { id: 3, instruction: 'Layer chicken and rice in a heavy pot.', duration: 300, tip: 'Add mint and coriander between layers.', expectedResult: 'Beautifully layered pot.' },
      { id: 4, instruction: 'Seal the lid and cook on low heat for 20 mins (Dum).', duration: 1200, tip: 'Use a heavy weight on the lid.', expectedResult: 'Fragrant steam filling the room.' },
      { id: 5, instruction: 'Rest for 10 mins before serving.', duration: 600, tip: 'Resting lets the flavors meld.', expectedResult: 'Perfect separate grains.' }
    ]
  },
  {
    name: 'Paneer Butter Masala',
    description: 'Soft paneer cubes in a rich, creamy tomato gravy.',
    cuisine: 'North Indian',
    mealType: 'dinner',
    diet: 'veg',
    difficulty: 'intermediate',
    prepTime: 15,
    cookTime: 30,
    servings: 3,
    calories: 445,
    protein: 18,
    tags: ['creamy', 'popular', 'restaurant-style'],
    regionSpecific: 'North Indian',
    ingredients: [
      { name: 'Paneer', quantity: '250g' },
      { name: 'Butter', quantity: '3 tbsp' },
      { name: 'Cream', quantity: '4 tbsp' },
      { name: 'Tomato Puree', quantity: '2 cups' },
      { name: 'Kashmiri Chili', quantity: '1 tsp' }
    ],
    steps: [
      { id: 1, instruction: 'Sauté ginger-garlic paste in butter.', duration: 120, tip: 'Don\'t let the butter burn.', expectedResult: 'Aromatic butter base.' },
      { id: 2, instruction: 'Add tomato puree and cook until oil separates.', duration: 900, tip: 'Cooking the tomato well is key.', expectedResult: 'Thick dark red gravy.' },
      { id: 3, instruction: 'Add paneer cubes and spices, simmer for 5 mins.', duration: 300, tip: 'Keep the flame low.', expectedResult: 'Paneer soaking up the sauce.' },
      { id: 4, instruction: 'Stir in fresh cream and kasuri methi.', duration: 60, tip: 'Kasuri methi adds the restaurant touch.', expectedResult: 'Velvety orange gravy.' },
      { id: 5, instruction: 'Serve with Naan or Kulcha.', duration: 30, tip: 'A dash of sugar balances the tang.', expectedResult: 'Delicious Paneer Butter Masala.' }
    ]
  },
  {
    name: 'Khaman Dhokla',
    description: 'Spongy, savory steamed chickpea flour cakes from Gujarat.',
    cuisine: 'Gujarati',
    mealType: 'snack',
    diet: 'veg',
    difficulty: 'intermediate',
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    calories: 160,
    protein: 8,
    tags: ['steamed', 'healthy', 'gujarati', 'soft'],
    regionSpecific: 'Gujarat',
    ingredients: [
      { name: 'Besan (Chickpea flour)', quantity: '1.5 cups' },
      { name: 'Eno fruit salt', quantity: '1 tsp' },
      { name: 'Mustard seeds', quantity: '1 tsp' },
      { name: 'Green chilies', quantity: '2' },
      { name: 'Curry leaves', quantity: 'a few' }
    ],
    steps: [
      { id: 1, instruction: 'Prepare a smooth batter of besan, water, salt and turmeric.', duration: 300, tip: 'Whisk well to avoid lumps.', expectedResult: 'Smooth yellow batter.' },
      { id: 2, instruction: 'Add Eno and stir quickly in one direction. It will froth up.', duration: 30, tip: 'Add Eno just before steaming.', expectedResult: 'Frothy and light batter.' },
      { id: 3, instruction: 'Pour into a greased pan and steam for 15-20 mins.', duration: 1200, tip: 'Don\'t open the steamer in between.', expectedResult: 'Puffy and spongy cake.' },
      { id: 4, instruction: 'Temper with mustard seeds, chilies and curry leaves in oil.', duration: 300, tip: 'Add a little water to the tempering for juiciness.', expectedResult: 'Shiny, moist dhokla pieces.' }
    ]
  }
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

async function seed() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected.');

    const collection = mongoose.connection.db.collection('recipes');
    console.log('🗑️ Clearing existing recipes...');
    await collection.deleteMany({});
    
    console.log(`🌱 Seeding ${FULL_RECIPES.length} high-quality, full-step recipes...`);
    
    const recipesToInsert = FULL_RECIPES.map((r, i) => ({
      ...r,
      id: `live_${i + 1}`,
      isAIGenerated: false,
      createdAt: new Date(),
      rating: 4.5 + Math.random() * 0.4,
      reviews: Math.floor(Math.random() * 1000) + 500,
      successScore: 90 + Math.floor(Math.random() * 9)
    }));

    await collection.insertMany(recipesToInsert);
    console.log('✨ Database Master Seeding Complete!');
    await mongoose.disconnect();
  } catch (err) {
    console.error('💥 Error:', err);
  }
}

seed();
