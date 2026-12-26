import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * @route   GET /api/dashboard/stats
 * @access  Private/Admin
 * One endpoint that returns everything the dashboard's summary cards
 * and charts need, computed with aggregation pipelines rather than
 * pulling full collections into memory.
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const paidOrderFilter = { status: { $ne: 'cancelled' } };

  const [
    totalOrders,
    totalCustomers,
    productsInStock,
    lowStockProducts,
    revenueAgg,
    recentOrders,
    bestSellers,
    monthlyRevenue,
  ] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments({ isActive: true, stock: { $gt: 0 } }),
    Product.find({ isActive: true, stock: { $lte: 5, $gt: 0 } }).select('name stock sku').limit(10),
    Order.aggregate([
      { $match: paidOrderFilter },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' }, totalSales: { $sum: 1 } } },
    ]),
    Order.find().populate('user', 'name email').sort('-createdAt').limit(10),
    Order.aggregate([
      { $match: paidOrderFilter },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]),
    Order.aggregate([
      { $match: paidOrderFilter },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]),
  ]);

  new ApiResponse(200, 'Dashboard stats fetched successfully', {
    totals: {
      orders: totalOrders,
      customers: totalCustomers,
      productsInStock,
      revenue: revenueAgg[0]?.totalRevenue || 0,
      sales: revenueAgg[0]?.totalSales || 0,
    },
    lowStockProducts,
    recentOrders,
    bestSellers,
    monthlyRevenue: monthlyRevenue.reverse(),
  }).send(res);
});
