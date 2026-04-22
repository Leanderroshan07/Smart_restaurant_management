import { MenuItem } from '../models/MenuItem.js';
import mongoose from 'mongoose';

async function seedMenuItems() {
  try {
    const uri = 'mongodb://localhost:27017/smart_restaurant';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    // Check if items already exist
    const existingItems = await MenuItem.countDocuments();
    if (existingItems > 0) {
      console.log('Menu items already exist. Skipping seed.');
      await mongoose.disconnect();
      return;
    }

    const sampleItems = [
      {
        name: 'Caesar Salad',
        description: 'Fresh romaine lettuce with parmesan and croutons',
        category: 'Appetizers',
        price: 8.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Garlic Bread',
        description: 'Crispy bread with garlic butter and herbs',
        category: 'Appetizers',
        price: 5.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Grilled Salmon',
        description: 'Fresh salmon fillet with lemon sauce',
        category: 'Mains',
        price: 24.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Spaghetti Carbonara',
        description: 'Classic Italian pasta with bacon and cream sauce',
        category: 'Mains',
        price: 18.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Chicken Tikka Masala',
        description: 'Tender chicken in creamy tomato-based curry sauce',
        category: 'Mains',
        price: 16.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'French Fries',
        description: 'Crispy golden fries with sea salt',
        category: 'Sides',
        price: 4.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Chocolate Cake',
        description: 'Rich chocolate cake with chocolate frosting',
        category: 'Desserts',
        price: 7.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Vanilla Ice Cream',
        description: 'Smooth and creamy vanilla ice cream',
        category: 'Desserts',
        price: 5.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Fresh Orange Juice',
        description: 'Freshly squeezed orange juice',
        category: 'Beverages',
        price: 4.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
      {
        name: 'Mojito',
        description: 'Refreshing mint and lime cocktail with rum',
        category: 'Cocktails',
        price: 10.99,
        isAvailable: true,
        isActive: true,
        createdBy: 'admin-seed',
      },
    ];

    await MenuItem.insertMany(sampleItems);
    console.log(`✅ Seeded ${sampleItems.length} menu items`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seedMenuItems();
