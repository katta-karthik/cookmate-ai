import mongoose from 'mongoose';
import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI;
const AI_API_URL = process.env.AI_API_URL;

async function upgrade() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected.');

    const collection = mongoose.connection.db.collection('recipes');
    const recipes = await collection.find({}).toArray();
    
    console.log(`📋 Found ${recipes.length} recipes to upgrade.`);

    for (const recipe of recipes) {
      console.log(`\n🚀 Upgrading: "${recipe.name}"...`);
      
      try {
        // Use AI to generate a high-quality version of this specific recipe
        const response = await axios.post(`${AI_API_URL}/generate-recipes`, {
          ingredients: [recipe.name, ...(recipe.ingredients || []).map(i => typeof i === 'string' ? i : i.name)],
          preferences: {
            skillLevel: recipe.difficulty || 'beginner',
            diet: recipe.diet || 'any'
          }
        }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 60000 // 60s for AI generation
        });

        const generatedRecipes = response.data.recipes;
        if (generatedRecipes && generatedRecipes.length > 0) {
          // Find the one that matches the name best, or just take the first
          const newRecipe = generatedRecipes[0];
          
          // Preserve the original ID and metadata if needed
          const upgradedDoc = {
            ...newRecipe,
            _id: recipe._id,
            regionSpecific: recipe.regionSpecific || newRecipe.regionSpecific,
            cuisine: recipe.cuisine || newRecipe.cuisine,
            isAIGenerated: true,
            upgradedAt: new Date()
          };

          await collection.replaceOne({ _id: recipe._id }, upgradedDoc);
          console.log(`✅ Successfully upgraded "${recipe.name}" with AI structure.`);
        } else {
          console.log(`⚠️ AI returned no results for "${recipe.name}". Skipping.`);
        }
      } catch (err) {
        console.error(`❌ Error upgrading "${recipe.name}": ${err.message}`);
      }
      
      // Wait a bit to avoid hitting Ngrok/Colab too hard
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    console.log('\n✨ Database Upgrade Complete!');
    await mongoose.disconnect();
  } catch (err) {
    console.error('💥 Critical Error:', err);
  }
}

upgrade();
