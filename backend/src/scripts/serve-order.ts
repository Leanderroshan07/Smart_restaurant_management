import { connectDB, disconnectDB } from '../config/database.js';
import { Order } from '../models/Order.js';

async function main() {
  try {
    await connectDB();
    const orderId = process.argv[2];
    if (!orderId) {
      console.error('Usage: npx tsx src/scripts/serve-order.ts <orderId>');
      process.exit(1);
    }

    console.log('Updating order', orderId, '-> served');
    const order = await Order.findByIdAndUpdate(orderId, { status: 'served' }, { new: true });
    console.log('Order updated:', order);

    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Error in serve-order script:', err);
    process.exit(1);
  }
}

main();
