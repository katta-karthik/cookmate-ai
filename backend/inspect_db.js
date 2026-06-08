import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

async function inspect() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const collectionName = 'recipes';
    console.log('Inspecting collection:', collectionName);
    
    const sample = await mongoose.connection.db.collection(collectionName).findOne({});
    console.log('SAMPLE DOCUMENT:');
    console.log(JSON.stringify(sample, null, 2));
    
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err);
  }
}

inspect();
