import mongoose, { Schema, Document } from 'mongoose';

export interface IWeeklyRevenue extends Document {
  dayOfWeek: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  weekOf: Date;
  revenue: number;
  createdAt: Date;
}

const WeeklyRevenueSchema = new Schema<IWeeklyRevenue>({
  dayOfWeek: {
    type: String,
    enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    required: true,
  },
  weekOf: { type: Date, required: true },
  revenue: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

WeeklyRevenueSchema.index({ dayOfWeek: 1, weekOf: 1 }, { unique: true });

export const WeeklyRevenue = mongoose.model<IWeeklyRevenue>(
  'WeeklyRevenue',
  WeeklyRevenueSchema
);
