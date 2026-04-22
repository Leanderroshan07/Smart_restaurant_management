import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  percentage: number;
  revenue: number;
  iconName?: string;
  createdAt: Date;
}

const CategorySchema = new Schema<ICategory>({
  name: { type: String, required: true, unique: true },
  percentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  revenue: { type: Number, default: 0 },
  iconName: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export const Category = mongoose.model<ICategory>('Category', CategorySchema);
