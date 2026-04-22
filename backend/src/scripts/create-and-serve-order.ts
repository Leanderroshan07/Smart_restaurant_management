import { connectDB, disconnectDB } from '../config/database.js';
import { Order } from '../models/Order.js';
import Table from '../models/Table.js';
import { DailyMetrics } from '../models/DailyMetrics.js';

async function run() {
  await connectDB();

  // Find an available table
  let table = await Table.findOne({ status: 'available' });
  if (!table) {
    // initialize a table if none available
    console.log('No available table found, creating one...');
    table = await Table.create({ tableNumber: 999, capacity: 4, status: 'available' });
  }

  console.log('Using table:', table._id.toString(), 'status:', table.status);

  // Create an order for that table
  const order = new Order({
    orderNumber: `TEST-ORD-${Date.now()}`,
    userId: 'test-user',
    tableId: table._id,
    items: [{ menuItemId: 'test', name: 'Test Item', price: 10, quantity: 1 }],
    totalAmount: 10,
    status: 'pending',
    orderType: 'dine-in',
    paymentStatus: 'pending',
  });

  await order.save();
  console.log('Created order', order._id.toString(), 'status:', order.status);

  // Reserve the table like the API does
  await Table.findByIdAndUpdate(table._id, { status: 'reserved', currentOrderId: order._id.toString() });
  const tableAfterReserve = await Table.findById(table._id);
  console.log('Table after reserving:', { id: tableAfterReserve._id.toString(), status: tableAfterReserve.status, currentOrderId: tableAfterReserve.currentOrderId });

  // Update order to served (this should trigger Order hook to release the table)
  const updated = await Order.findByIdAndUpdate(order._id, { status: 'served' }, { new: true });
  console.log('Order after status update:', { id: updated?._id.toString(), status: updated?.status });

  const tableAfterServe = await Table.findById(table._id);
  console.log('Table after serving order:', { id: tableAfterServe._id.toString(), status: tableAfterServe.status, currentOrderId: tableAfterServe.currentOrderId });

  await disconnectDB();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
