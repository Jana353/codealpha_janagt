import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import Order from '@/lib/db/Order';
import Product from '@/lib/db/Product';
import User from '@/lib/db/User';

export async function GET() {
  try {
    await dbConnect();

    const totalOrders = await Order.countDocuments({});
    
    const revenueResult = await Order.aggregate([
      { $match: { 'paymentInfo.status': 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    const totalCustomers = await User.countDocuments({ role: 'customer' });

    const lowStockProducts = await Product.find({
      $or: [
        { 'variants.stock': { $lte: 5 } },
        { 'variants': { $size: 0 } }
      ]
    }).limit(5);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const salesOverTime = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo }, 'paymentInfo.status': 'paid' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const salesChartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const match = salesOverTime.find((s) => s._id === dateStr);
      salesChartData.push({
        date: dateStr,
        revenue: match ? match.revenue : 0,
        orders: match ? match.orders : 0
      });
    }

    const categoryPerformance = await Order.aggregate([
      { $match: { 'paymentInfo.status': 'paid' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.categoryId',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category.name',
          sales: { $sum: { $multiply: ['$items.qty', '$items.priceAtPurchase'] } },
          units: { $sum: '$items.qty' }
        }
      },
      { $sort: { sales: -1 } },
      { $limit: 5 }
    ]);

    const topProducts = await Order.aggregate([
      { $match: { 'paymentInfo.status': 'paid' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.productName' },
          sales: { $sum: { $multiply: ['$items.qty', '$items.priceAtPurchase'] } },
          units: { $sum: '$items.qty' }
        }
      },
      { $sort: { sales: -1 } },
      { $limit: 5 }
    ]);

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          totalOrders,
          totalCustomers,
          lowStockCount: lowStockProducts.length
        },
        salesChartData,
        categoryPerformance: categoryPerformance.map((c) => ({
          name: c._id,
          sales: c.sales,
          units: c.units
        })),
        topProducts: topProducts.map((p) => ({
          id: p._id,
          name: p.name,
          sales: p.sales,
          units: p.units
        })),
        lowStockProducts: lowStockProducts.map((p) => ({
          id: p._id,
          name: p.name,
          brand: p.brand,
          stock: p.variants.reduce((acc: number, v: any) => acc + v.stock, 0)
        }))
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
