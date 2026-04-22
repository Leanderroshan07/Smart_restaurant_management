import { connectDB, disconnectDB } from '../config/database.js';
import Table from '../models/Table.js';
import { Order } from '../models/Order.js';
import { DailyMetrics } from '../models/DailyMetrics.js';

async function run() {
  await connectDB();

  try {
    const tables = await Table.find({ currentOrderId: { $ne: null } }).lean();
    console.log(`Found ${tables.length} tables with currentOrderId set`);

    let released = 0;
    for (const t of tables) {
      const orderId = t.currentOrderId;
      let order = null;
      try {
        order = await Order.findById(orderId).lean();
      } catch (err) {
        console.error('Error finding order for table', t._id, err.message || err);
      }

      if (!order) {
        // No order found -> clear table
        await Table.findByIdAndUpdate(t._id, { status: 'available', currentOrderId: null });
        console.log(`Released table ${t.tableNumber} (${t._id}) - no order found`);
        released++;
        continue;
      }

      const terminalStatuses = ['served', 'completed', 'cancelled'];
      if (terminalStatuses.includes(order.status)) {
        await Table.findByIdAndUpdate(t._id, { status: 'available', currentOrderId: null });
        console.log(`Released table ${t.tableNumber} (${t._id}) - order ${order._id} status=${order.status}`);
        released++;
      } else {
        // Keep as reserved/occupied depending on status
        const newStatus = ['preparing', 'ready', 'confirmed', 'pending'].includes(order.status) ? 'reserved' : t.status;
        await Table.findByIdAndUpdate(t._id, { status: newStatus, currentOrderId: t.currentOrderId });
        console.log(`Kept table ${t.tableNumber} (${t._id}) as ${newStatus} - order ${order._id} status=${order.status}`);
      }
    }

    console.log(`Backfill finished. Released ${released} tables.`);
  } catch (err) {
    console.error('Backfill error:', err);
  } finally {
    await disconnectDB();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
