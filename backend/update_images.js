import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const IMAGE_MAP = {
  'Chicken Biryani': '/recipes/Chicken Biryani.jpg',
  'Chicken Tikka Masala': '/recipes/Chicken Tikka Masala.jpg',
  'Classic Samosa': '/recipes/Classic Samosa.jpg',
  'Dal Tadka': '/recipes/Dal Tadka.jpg',
  'Khaman Dhokla': '/recipes/Khaman Dhokla.jpg',
  'Masala Dosa': '/recipes/Masala Dosa.jpg',
  'Palak Paneer': '/recipes/Palak Paneer.jpg',
  'Paneer Butter Masala': '/recipes/Paneer Butter Masala.jpg',
  'Pav Bhaji': '/recipes/Pav Bhaji.jpg',
  'Pesarattu (Green Gram Dosa)': '/recipes/Pesarattu (Green Gram Dosa).jpg'
};

async function updateImages() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected.');

    const collection = mongoose.connection.db.collection('recipes');
    
    for (const [name, path] of Object.entries(IMAGE_MAP)) {
      const result = await collection.updateOne(
        { name: name },
        { $set: { image: path } }
      );
      if (result.matchedCount > 0) {
        console.log(`🖼️ Updated image for "${name}" to ${path}`);
      } else {
        // Try a fuzzy match if exact name fails
        const fuzzyResult = await collection.updateOne(
          { name: { $regex: new RegExp(name.split(' ')[0], 'i') } },
          { $set: { image: path } }
        );
        if (fuzzyResult.matchedCount > 0) {
          console.log(`🖼️ Fuzzy updated image for "${name}" to ${path}`);
        } else {
          console.log(`⚠️ Could not find recipe "${name}" in database.`);
        }
      }
    }
    
    console.log('✨ All 10 Image Updates Complete!');
    await mongoose.disconnect();
  } catch (err) {
    console.error('💥 Error:', err);
  }
}

updateImages();
