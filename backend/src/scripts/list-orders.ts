import { connectDB, disconnectDB } from '../config/database.js';
import { Order } from '../models/Order.js';

async function run() {
  await connectDB();

  const orders = await Order.find().limit(20).lean();
  console.log('Total orders fetched:', orders.length);
  orders.forEach((o) => {
    console.log({ id: o._id?.toString?.(), status: o.status, tableId: o.tableId, tableName: o.tableName, orderNumber: o.orderNumber });
  });

  await disconnectDB();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
