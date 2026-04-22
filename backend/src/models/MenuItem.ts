import mongoose, { Schema, Document } from 'mongoose';

export interface IMenuItem extends Document {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image?: string;
  isAvailable: boolean;
  isActive: boolean;
  createdBy: string; // Admin ID
  createdAt: Date;
  updatedAt: Date;
}

const MenuItemSchema = new Schema<IMenuItem>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Appetizers', 'Mains', 'Sides', 'Desserts', 'Beverages', 'Cocktails'],
    required: true,
  },
  price: { type: Number, required: true, min: 0 },
  image: { type: String },
  isAvailable: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  createdBy: { type: String, required: true }, // Admin ID
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Index for faster queries
MenuItemSchema.index({ category: 1 });
MenuItemSchema.index({ isActive: 1 });
MenuItemSchema.index({ createdBy: 1 });

export const MenuItem = mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);
