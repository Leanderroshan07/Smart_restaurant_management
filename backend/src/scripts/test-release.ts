import { connectDB, disconnectDB } from '../config/database.js';
import { Order } from '../models/Order.js';
import Table from '../models/Table.js';

async function run() {
  await connectDB();

  // Find an order that has a table and is not yet served/completed/cancelled
  const order = await Order.findOne({
    tableId: { $exists: true, $ne: null },
    status: { $nin: ['served', 'completed', 'cancelled'] },
  });

  if (!order) {
    console.log('No suitable order found to test.');
    await disconnectDB();
    return;
  }

  console.log('Found order:', order._id.toString(), 'current status:', order.status);

  const updated = await Order.findByIdAndUpdate(
    order._id,
    { status: 'served' },
    { new: true }
  );

  console.log('Order status after update:', updated?.status);

  if (updated && updated.tableId) {
    const table = await Table.findById(updated.tableId);
    console.log('Table after order update:', table);
  }

  await disconnectDB();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
