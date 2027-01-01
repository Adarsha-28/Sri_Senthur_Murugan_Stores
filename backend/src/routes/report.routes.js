import { Router } from 'express';
import ExcelJS from 'exceljs';
import { Sale } from '../models/Sale.js';
import { requireAuth } from '../middleware/auth.js';
import { getTodayIST, paiseToRupees } from '../utils/formatters.js';

const router = Router();
router.use(requireAuth);

async function buildRangeReport(from, to) {
  const [byDate, byCategory, totals] = await Promise.all([
    Sale.aggregate([
      { $match: { businessDate: { $gte: from, $lte: to } } },
      { $group: { _id: '$businessDate', totalPaise: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Sale.aggregate([
      { $match: { businessDate: { $gte: from, $lte: to } } },
      {
        $group: {
          _id: '$category',
          totalPaise: { $sum: '$amountPaise' },
          cashPaise: {
            $sum: { $cond: [{ $eq: [{ $ifNull: ['$paymentMode', 'cash'] }, 'cash'] }, '$amountPaise', 0] },
          },
          gpayPaise: {
            $sum: { $cond: [{ $eq: ['$paymentMode', 'gpay'] }, '$amountPaise', 0] },
          },
          count: { $sum: 1 },
        },
      },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
      { $unwind: '$cat' },
      { $project: { name: '$cat.name', totalPaise: 1, cashPaise: 1, gpayPaise: 1, count: 1 } },
      { $sort: { totalPaise: -1 } },
    ]),
    Sale.aggregate([
      { $match: { businessDate: { $gte: from, $lte: to } } },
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
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const grandPaise = totals[0]?.totalPaise || 0;
  return {
    from,
    to,
    grandTotal: paiseToRupees(grandPaise),
    cashTotal: paiseToRupees(totals[0]?.cashPaise || 0),
    gpayTotal: paiseToRupees(totals[0]?.gpayPaise || 0),
    entryCount: totals[0]?.count || 0,
    byDate: byDate.map((d) => ({ date: d._id, total: paiseToRupees(d.totalPaise), count: d.count })),
    byCategory: byCategory.map((c) => ({
      name: c.name,
      cash: paiseToRupees(c.cashPaise || 0),
      gpay: paiseToRupees(c.gpayPaise || 0),
      total: paiseToRupees(c.totalPaise),
      count: c.count,
    })),
  };
}

router.get('/daily', async (req, res, next) => {
  try {
    const date = req.query.date || getTodayIST();
    const report = await buildRangeReport(date, date);
    const entries = await Sale.find({ businessDate: date })
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json({
      ...report,
      entries: entries.map((e) => ({
        _id: e._id,
        category: e.category?.name || 'Unknown',
        amount: paiseToRupees(e.amountPaise),
        description: e.description,
        businessDate: e.businessDate,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/weekly', async (req, res, next) => {
  try {
    const to = req.query.to || getTodayIST();
    const d = new Date(`${to}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 6);
    const from = req.query.from || d.toISOString().slice(0, 10);
    res.json(await buildRangeReport(from, to));
  } catch (err) {
    next(err);
  }
});

router.get('/monthly', async (req, res, next) => {
  try {
    const today = getTodayIST();
    const year = Number(req.query.year || today.slice(0, 4));
    const month = Number(req.query.month || today.slice(5, 7));
    const mm = String(month).padStart(2, '0');
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    res.json(await buildRangeReport(`${year}-${mm}-01`, `${year}-${mm}-${String(lastDay).padStart(2, '0')}`));
  } catch (err) {
    next(err);
  }
});

router.get('/yearly', async (req, res, next) => {
  try {
    const year = Number(req.query.year || getTodayIST().slice(0, 4));
    res.json(await buildRangeReport(`${year}-01-01`, `${year}-12-31`));
  } catch (err) {
    next(err);
  }
});

router.get('/export', async (req, res, next) => {
  try {
    const to = req.query.to || getTodayIST();
    const from = req.query.from || to;
    const report = await buildRangeReport(from, to);
    const sales = await Sale.find({ businessDate: { $gte: from, $lte: to } })
      .populate('category', 'name')
      .sort({ businessDate: 1, createdAt: 1 });

    const wb = new ExcelJS.Workbook();
    const summarySheet = wb.addWorksheet('Category Summary');
    summarySheet.columns = [
      { header: 'Category', key: 'name', width: 25 },
      { header: 'Cash (INR)', key: 'cash', width: 16 },
      { header: 'GPay (INR)', key: 'gpay', width: 16 },
      { header: 'Entries', key: 'count', width: 12 },
      { header: 'Total (INR)', key: 'total', width: 18 },
    ];
    report.byCategory.forEach((row) => summarySheet.addRow(row));
    summarySheet.addRow({
      name: 'GRAND TOTAL',
      cash: report.cashTotal,
      gpay: report.gpayTotal,
      count: report.entryCount,
      total: report.grandTotal,
    });

    const detailSheet = wb.addWorksheet('Sales Entries');
    detailSheet.columns = [
      { header: 'Business Date', key: 'businessDate', width: 16 },
      { header: 'Category', key: 'category', width: 22 },
      { header: 'Payment Mode', key: 'paymentMode', width: 14 },
      { header: 'Amount (INR)', key: 'amount', width: 16 },
      { header: 'Description', key: 'description', width: 35 },
    ];
    sales.forEach((s) =>
      detailSheet.addRow({
        businessDate: s.businessDate,
        category: s.category?.name || 'Unknown',
        paymentMode: s.paymentMode === 'gpay' ? 'GPay' : 'Cash',
        amount: paiseToRupees(s.amountPaise),
        description: s.description,
      })
    );

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="SSMS_Sales_${from}_to_${to}.xlsx"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
});

export default router;
