import mongoose from 'mongoose';

export async function updateDailyMetrics() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const OrderModel = mongoose.model('Order');
    const TableModel = mongoose.model('Table');
    const DailyMetricsModel = mongoose.model('DailyMetrics');

    // Total tables
    const totalTables = await TableModel.countDocuments();

    // Active orders (not completed/cancelled)
    const activeOrders = await OrderModel.countDocuments({
      status: { $nin: ['completed', 'cancelled'] },
    });

    // Completed statuses used for revenue/sales
    const completedStatuses = ['served', 'completed'];

    // Today's revenue and sales count (aggregation)
    const revenueAgg = await OrderModel.aggregate([
      {
        $match: {
          status: { $in: completedStatuses },
          createdAt: { $gte: today, $lt: tomorrow },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          salesCount: { $sum: 1 },
        },
      },
    ]);

    const todayRevenue = revenueAgg[0]?.totalRevenue || 0;
    const dailySalesCount = revenueAgg[0]?.salesCount || 0;

    // Occupied/reserved tables count
    const occupiedTables = await TableModel.countDocuments({
      status: { $in: ['occupied', 'reserved'] },
    });

    // Upsert today's metrics
    await DailyMetricsModel.findOneAndUpdate(
      { date: { $gte: today, $lt: tomorrow } },
      {
        $set: {
          date: today,
          totalRevenue: todayRevenue,
          activeOrders,
          occupiedTables,
          totalTables,
          salesCount: dailySalesCount,
          updatedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    console.error('Error updating daily metrics:', error);
  }
}

export default { updateDailyMetrics };
