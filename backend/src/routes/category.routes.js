import { Router } from 'express';
import { z } from 'zod';
import { Category } from '../models/Category.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(250).optional().default(''),
  items: z.array(z.string().trim().min(1).max(80)).optional(),
});

router.get('/', async (req, res, next) => {
  try {
    const filter = req.query.activeOnly === 'true' ? { isActive: true } : {};
    const categories = await Category.find(filter).sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const data = categorySchema.parse(req.body);
    const category = await Category.create(data);
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ category });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const data = categorySchema.parse(req.body);
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    category.name = data.name;
    category.description = data.description;
    if (data.items !== undefined) {
      category.items = data.items;
    }
    await category.save();
    res.json({ category });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const { isActive } = z.object({ isActive: z.boolean() }).parse(req.body);
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ category });
  } catch (err) {
    next(err);
  }
});

export default router;
