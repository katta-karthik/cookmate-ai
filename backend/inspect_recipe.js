import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function inspect() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected');
    
    const collection = mongoose.connection.db.collection('recipes');
    const sample = await collection.findOne({ name: /Shorshe Ilish/i });
    
    console.log('--- SAMPLE RECIPE ---');
    console.log(JSON.stringify(sample, null, 2));
    
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}

inspect();
