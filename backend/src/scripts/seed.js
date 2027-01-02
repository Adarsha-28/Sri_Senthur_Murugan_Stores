import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { Category } from '../models/Category.js';

const defaultCategories = [
  { name: 'Stationery', description: 'Notebooks, pens, office and school supplies' },
  { name: 'Fancy', description: 'Bangles, hair accessories, imitation jewellery and fancy items' },
  { name: 'Gifts', description: 'Gift articles and wrapping' },
  { name: 'Tailoring', description: 'Tailoring materials and services' },
];

async function seed() {
  await connectDB();

  const email = (process.env.ADMIN_EMAIL || 'admin@store.com').toLowerCase();
  const existingAdmin = await Admin.findOne({ email });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 12);
    await Admin.create({
      name: process.env.ADMIN_NAME || 'Store Administrator',
      email,
      passwordHash,
    });
    console.log(`Seeded admin: ${email}`);
  }

  for (const cat of defaultCategories) {
    await Category.updateOne(
      { normalizedName: cat.name.toLowerCase() },
      { $setOnInsert: { ...cat, normalizedName: cat.name.toLowerCase(), isActive: true } },
      { upsert: true }
    );
  }
  console.log('Seeded default categories');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
