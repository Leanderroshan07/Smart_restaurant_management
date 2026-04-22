import mongoose, { Schema, Document } from 'mongoose';

export interface ITable extends Document {
  tableNumber: number;
  capacity: number;
  status: 'available' | 'reserved' | 'occupied';
  currentOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const tableSchema = new Schema<ITable>(
  {
    tableNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'occupied'],
      default: 'available',
    },
    currentOrderId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Post-save and post-update hooks to refresh daily metrics
tableSchema.post('save', function () {
  (async () => {
    try {
      const metricsMod = await import('../utils/metrics.js');
      const updater =
        metricsMod.updateDailyMetrics || (metricsMod.default && metricsMod.default.updateDailyMetrics) || metricsMod.default || metricsMod;
      if (typeof updater === 'function') await updater();
    } catch (err) {
      console.error('Error updating daily metrics (Table post save):', err);
    }
  })();
});

tableSchema.post('findOneAndUpdate', function () {
  (async () => {
    try {
      const metricsMod = await import('../utils/metrics.js');
      const updater =
        metricsMod.updateDailyMetrics || (metricsMod.default && metricsMod.default.updateDailyMetrics) || metricsMod.default || metricsMod;
      if (typeof updater === 'function') await updater();
    } catch (err) {
      console.error('Error updating daily metrics (Table post findOneAndUpdate):', err);
    }
  })();
});

  export default mongoose.model<ITable>('Table', tableSchema);
