import { connectDB, disconnectDB } from '../config/database.js';
// Ensure models are registered before calling the metrics updater
import '../models/Order.js';
import '../models/Table.js';
import '../models/DailyMetrics.js';
import { updateDailyMetrics } from '../utils/metrics.js';

async function main() {
  try {
    await connectDB();
    console.log('Running updateDailyMetrics()...');
    await updateDailyMetrics();
    console.log('updateDailyMetrics completed');
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('backfill-metrics error:', err);
    process.exit(1);
  }
}

main();
