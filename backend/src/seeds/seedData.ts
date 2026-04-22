import { connectDB, disconnectDB } from '../config/database.js';
import { Order } from '../models/Order.js';
import { Category } from '../models/Category.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { DailyMetrics } from '../models/DailyMetrics.js';
import { WeeklyRevenue } from '../models/WeeklyRevenue.js';

async function seedData() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Clear existing data
    await Order.deleteMany({});
    await Category.deleteMany({});
    await ActivityLog.deleteMany({});
    await DailyMetrics.deleteMany({});
    await WeeklyRevenue.deleteMany({});

    // Seed Orders
    const orders = await Order.insertMany([
      {
        orderNumber: 'ORD-001',
        tableName: 'Table 01',
        status: 'completed',
        itemCount: 3,
        totalAmount: 45.50,
      },
      {
        orderNumber: 'ORD-002',
        tableName: 'Table 05',
        status: 'preparing',
        itemCount: 2,
        totalAmount: 32.00,
      },
      {
        orderNumber: 'ORD-003',
        tableName: 'Table 08',
        status: 'pending',
        itemCount: 4,
        totalAmount: 67.50,
      },
    ]);

    // Seed Categories
    await Category.insertMany([
      {
        name: 'Main Courses',
        percentage: 45,
        revenue: 5580.00,
        iconName: 'restaurant',
      },
      {
        name: 'Appetizers',
        percentage: 25,
        revenue: 3100.00,
        iconName: 'restaurant_menu',
      },
      {
        name: 'Desserts',
        percentage: 20,
        revenue: 2480.00,
        iconName: 'cake',
      },
      {
        name: 'Beverages',
        percentage: 10,
        revenue: 1240.00,
        iconName: 'local_drink',
      },
    ]);

    // Seed Activity Logs
    const orderId = orders[0]._id;
    await ActivityLog.insertMany([
      {
        orderId,
        action: 'Order Created',
        description: 'New order placed at Table 01',
      },
      {
        orderId,
        action: 'Order Prepared',
        description: 'Kitchen started preparation',
      },
      {
        orderId,
        action: 'Order Completed',
        description: 'Order completed and served',
      },
    ]);

    // Seed Daily Metrics
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await DailyMetrics.insertMany([
      {
        date: today,
        totalRevenue: 12450.00,
        activeOrders: 18,
        occupiedTables: 12,
        totalTables: 20,
        salesCount: 245,
      },
    ]);

    // Seed Weekly Revenue
    const monday = new Date(today);
    monday.setDate(monday.getDate() - monday.getDay() + 1);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyData = days.map((day, index) => ({
      dayOfWeek: day as any,
      weekOf: monday,
      revenue: Math.floor(Math.random() * 5000) + 3000,
    }));

    await WeeklyRevenue.insertMany(weeklyData);

    console.log('✅ Database seeded successfully!');
    await disconnectDB();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedData();
