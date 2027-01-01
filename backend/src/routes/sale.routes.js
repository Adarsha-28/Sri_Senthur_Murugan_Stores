import { Router } from 'express';
import { z } from 'zod';
import { Sale } from '../models/Sale.js';
import { Category } from '../models/Category.js';
import { AuditLog } from '../models/AuditLog.js';
import { requireAuth } from '../middleware/auth.js';
import { rupeesToPaise, paiseToRupees, getTodayIST } from '../utils/formatters.js';

const router = Router();
router.use(requireAuth);

const saleSchema = z.object({
  category: z.string().min(1),
  amount: z.coerce.number().positive(),
  paymentMode: z.enum(['cash', 'gpay']).default('cash'),
  businessDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default(() => getTodayIST()),
  description: z.string().trim().max(300).optional().default(''),
});

const serializeSale = (s) => ({
  _id: s._id,
  category: s.category,
  amountPaise: s.amountPaise,
  amount: paiseToRupees(s.amountPaise),
  paymentMode: s.paymentMode || 'cash',
  businessDate: s.businessDate,
  description: s.description,
  createdAt: s.createdAt,
  updatedAt: s.updatedAt,
});

router.post('/', async (req, res, next) => {
  try {
    const data = saleSchema.parse(req.body);
    const category = await Category.findOne({ _id: data.category, isActive: true });
    if (!category) return res.status(400).json({ message: 'Active category is required' });

    const sale = await Sale.create({
      category: category._id,
      amountPaise: rupeesToPaise(data.amount),
      paymentMode: data.paymentMode,
      businessDate: data.businessDate,
      description: data.description,
      createdBy: req.admin._id,
    });

    await sale.populate('category', 'name isActive');
    res.status(201).json({ sale: serializeSale(sale) });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { from, to, category, paymentMode, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (from || to) {
      filter.businessDate = {};
      if (from) filter.businessDate.$gte = from;
      if (to) filter.businessDate.$lte = to;
    }
    if (category) filter.category = category;
    if (paymentMode === 'cash') filter.paymentMode = { $ne: 'gpay' };
    else if (paymentMode === 'gpay') filter.paymentMode = 'gpay';

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total, summaryAgg] = await Promise.all([
      Sale.find(filter)
        .populate('category', 'name isActive')
        .sort({ businessDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Sale.countDocuments(filter),
      Sale.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalPaise: { $sum: '$amountPaise' },
            cashPaise: {
              $sum: { $cond: [{ $eq: [{ $ifNull: ['$paymentMode', 'cash'] }, 'cash'] }, '$amountPaise', 0] },
            },
            gpayPaise: {
              $sum: { $cond: [{ $eq: ['$paymentMode', 'gpay'] }, '$amountPaise', 0] },
            },
          },
        },
      ]),
    ]);

    const agg = summaryAgg[0];
    res.json({
      sales: items.map(serializeSale),
      summary: {
        totalAmount: paiseToRupees(agg?.totalPaise || 0),
        cashAmount: paiseToRupees(agg?.cashPaise || 0),
        gpayAmount: paiseToRupees(agg?.gpayPaise || 0),
      },
      pagination: { total, page: Number(page), limit: Number(limit) },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('category', 'name isActive');
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json({ sale: serializeSale(sale) });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const data = saleSchema.parse(req.body);
    const existing = await Sale.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Sale not found' });

    const oldData = existing.toObject();
    existing.category = data.category;
    existing.amountPaise = rupeesToPaise(data.amount);
    existing.paymentMode = data.paymentMode;
    existing.businessDate = data.businessDate;
    existing.description = data.description;
    existing.updatedBy = req.admin._id;
    await existing.save();

    await AuditLog.create({
      action: 'UPDATE_SALE',
      entityType: 'Sale',
      entityId: existing._id,
      oldData,
      newData: existing.toObject(),
      performedBy: req.admin._id,
    });

    await existing.populate('category', 'name isActive');
    res.json({ sale: serializeSale(existing) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const existing = await Sale.findByIdAndDelete(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Sale not found' });

    await AuditLog.create({
      action: 'DELETE_SALE',
      entityType: 'Sale',
      entityId: existing._id,
      oldData: existing.toObject(),
      performedBy: req.admin._id,
    });

    res.json({ message: 'Sale deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
