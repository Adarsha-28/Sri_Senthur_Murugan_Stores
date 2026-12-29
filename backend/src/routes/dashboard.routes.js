import { Router } from 'express';
import { Sale } from '../models/Sale.js';
import { requireAuth } from '../middleware/auth.js';
import { getTodayIST, paiseToRupees } from '../utils/formatters.js';

const router = Router();
router.use(requireAuth);

router.get('/summary', async (req, res, next) => {
  try {
    const date = req.query.date || getTodayIST();
    const [agg] = await Sale.aggregate([
      { $match: { businessDate: date } },
      { $group: { _id: null, totalPaise: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
    ]);

    res.json({
      date,
      totalPaise: agg?.totalPaise || 0,
      totalAmount: paiseToRupees(agg?.totalPaise || 0),
      entryCount: agg?.count || 0,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/category-breakdown', async (req, res, next) => {
  try {
    const date = req.query.date || getTodayIST();
    const rows = await Sale.aggregate([
      { $match: { businessDate: date } },
      { $group: { _id: '$category', totalPaise: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
      { $unwind: '$cat' },
      { $project: { categoryId: '$_id', name: '$cat.name', totalPaise: 1, count: 1 } },
      { $sort: { totalPaise: -1 } },
    ]);

    res.json({
      date,
      breakdown: rows.map((r) => ({ ...r, totalAmount: paiseToRupees(r.totalPaise) })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/sales-trend', async (req, res, next) => {
  try {
    const to = req.query.to || getTodayIST();
    const fromDate = new Date(`${to}T00:00:00Z`);
    fromDate.setUTCDate(fromDate.getUTCDate() - 6);
    const from = req.query.from || fromDate.toISOString().slice(0, 10);

    const rows = await Sale.aggregate([
      { $match: { businessDate: { $gte: from, $lte: to } } },
      { $group: { _id: '$businessDate', totalPaise: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      from,
      to,
      trend: rows.map((r) => ({
        date: r._id,
        totalPaise: r.totalPaise,
        totalAmount: paiseToRupees(r.totalPaise),
        count: r.count,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
