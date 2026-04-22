import mongoose, { Schema, Document } from 'mongoose';

export interface IDailyMetrics extends Document {
  date: Date;
  totalRevenue: number;
  activeOrders: number;
  occupiedTables: number;
  totalTables: number;
  salesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const DailyMetricsSchema = new Schema<IDailyMetrics>({
  date: { type: Date, required: true, unique: true },
  totalRevenue: { type: Number, default: 0 },
  activeOrders: { type: Number, default: 0 },
  occupiedTables: { type: Number, default: 0 },
  totalTables: { type: Number, default: 20 },
  salesCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const DailyMetrics = mongoose.model<IDailyMetrics>(
  'DailyMetrics',
  DailyMetricsSchema
);
