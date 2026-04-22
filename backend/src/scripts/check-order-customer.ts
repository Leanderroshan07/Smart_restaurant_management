import { connectDB, disconnectDB } from '../config/database.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';

async function run() {
  await connectDB();
  const order = await Order.findOne({ userId: { $exists: true, $ne: null } }).lean();
  if (!order) {
    console.log('No order with userId found');
    await disconnectDB();
    return;
  }
  console.log('Found order id:', order._id.toString(), 'userId:', order.userId);
  const user = await User.findById(order.userId).lean();
  console.log('User:', user ? { id: user._id.toString(), name: user.name, email: user.email, customerCode: user.customerCode } : 'not found');
  await disconnectDB();
}

run().catch((e) => console.error(e));
