const Product = require('../models/Product');

// GET /api/dashboard/summary
const getDashboardSummary = async (req, res, next) => {
  try {
    const [summaryAgg, lowStockProducts, categories] = await Promise.all([
      Product.aggregate([
        {
          $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            totalUnits: { $sum: '$quantity' },
            lowStockCount: {
              $sum: {
                $cond: [{ $lte: ['$quantity', '$lowStockThreshold'] }, 1, 0],
              },
            },
          },
        },
      ]),
      Product.find({
        $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
      })
        .sort({ quantity: 1 })
        .limit(10),
      Product.distinct('category'),
    ]);

    const summary = summaryAgg[0] || {
      totalProducts: 0,
      totalUnits: 0,
      lowStockCount: 0,
    };

    res.status(200).json({
      totalProducts: summary.totalProducts,
      totalUnits: summary.totalUnits,
      lowStockCount: summary.lowStockCount,
      lowStockProducts,
      categories: categories.sort(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary };
