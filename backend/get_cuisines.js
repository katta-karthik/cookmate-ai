import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

async function getCuisines() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const cuisines = await mongoose.connection.db.collection('recipes').distinct('cuisine');
    console.log('Unique Cuisines:', cuisines);
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err);
  }
}

getCuisines();
