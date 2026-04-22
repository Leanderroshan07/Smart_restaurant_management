import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog extends Document {
  orderId?: mongoose.Types.ObjectId;
  action: string;
  description?: string;
  timestamp: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>({
  orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
  action: { type: String, required: true },
  description: { type: String },
  timestamp: { type: Date, default: Date.now },
});

export const ActivityLog = mongoose.model<IActivityLog>(
  'ActivityLog',
  ActivityLogSchema
);
