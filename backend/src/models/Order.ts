import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface IOrder extends Document {
  _id: string;
  orderNumber: string;
  userId: string;
  telegramUserId?: string;
  tableId?: string;
  items: IOrderItem[];
  tableName?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  totalAmount: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentMethod?: 'card' | 'upi' | 'cash';
  notes?: string;
  deliveryAddress?: string;
  estimatedTime?: number; // in minutes
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema({
  menuItemId: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  notes: { type: String },
}, { _id: false });

const OrderSchema = new Schema<IOrder>({
  orderNumber: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  telegramUserId: { type: String, sparse: true, index: true },
  tableId: { type: Schema.Types.ObjectId, ref: 'Table', required: false },
  items: [OrderItemSchema],
  tableName: { type: String },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled'],
    default: 'pending',
    index: true,
  },
  orderType: {
    type: String,
    enum: ['dine-in', 'takeaway', 'delivery'],
    default: 'dine-in',
  },
  totalAmount: { type: Number, required: true, min: 0 },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'upi', 'cash'],
  },
  notes: { type: String },
  deliveryAddress: { type: String },
  estimatedTime: { type: Number }, // minutes
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Composite index for faster queries
OrderSchema.index({ userId: 1, createdAt: -1 });

// Helper to release table when order reaches terminal/serving states
async function releaseTableIfNeeded(orderDoc: any) {
  if (!orderDoc || !orderDoc.tableId) return;
  try {
    const mod = await import('./Table.js');
    const TableModel = mod.default || mod;
    const releaseStatuses = ['served', 'completed'];
    if (releaseStatuses.includes(orderDoc.status)) {
      await TableModel.findByIdAndUpdate(orderDoc.tableId, {
        status: 'available',
        currentOrderId: null,
      });
    }
  } catch (err) {
    console.error('Error releasing table from Order hook:', err);
  }
}

// Post-save hook: update metrics and release table when applicable
OrderSchema.post('save', function (doc: any) {
  try {
    // release table if status requires it
    (async () => {
      await releaseTableIfNeeded(doc);
    })().catch((e) => console.error(e));

    // update metrics
    (async () => {
      try {
        const metricsMod = await import('../utils/metrics.js');
        const updater =
          metricsMod.updateDailyMetrics || (metricsMod.default && metricsMod.default.updateDailyMetrics) || metricsMod.default || metricsMod;
        if (typeof updater === 'function') await updater();
      } catch (err) {
        console.error('Error updating daily metrics (Order post save):', err);
      }
    })();
  } catch (err) {
    console.error('Error in Order post save hook:', err);
  }
});

// Post findOneAndUpdate hook: the updated document is passed as first arg
OrderSchema.post('findOneAndUpdate', function (doc: any) {
  try {
    if (doc) {
      console.log(`[Order Hook] Order ${doc.orderNumber} status: ${doc.status}, tableId: ${doc.tableId}`);
      (async () => {
        await releaseTableIfNeeded(doc);
      })().catch((e) => console.error(e));
    }

    (async () => {
      try {
        const metricsMod = await import('../utils/metrics.js');
        const updater =
          metricsMod.updateDailyMetrics || (metricsMod.default && metricsMod.default.updateDailyMetrics) || metricsMod.default || metricsMod;
        if (typeof updater === 'function') await updater();
      } catch (err) {
        console.error('Error updating daily metrics (Order post findOneAndUpdate):', err);
      }
    })();
  } catch (err) {
    console.error('Error in Order post findOneAndUpdate hook:', err);
  }
});

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
