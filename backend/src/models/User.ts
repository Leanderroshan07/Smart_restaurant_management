import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'user' | 'manager' | 'admin';
  isActive: boolean;
  customerCode: string;
  telegramUserId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  customerCode: { type: String, unique: true, default: () => `CUST-${Date.now().toString(36)}-${Math.random().toString(36).substr(2,5)}` },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['user', 'manager', 'admin'],
    default: 'user',
    index: true,
  },
  isActive: { type: Boolean, default: true },
  telegramUserId: { type: String, sparse: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const User = mongoose.model<IUser>('User', UserSchema);
