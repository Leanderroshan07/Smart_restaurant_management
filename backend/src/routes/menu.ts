import express, { Router, Request, Response } from 'express';
import { MenuItem } from '../models/MenuItem.js';
import { verifyToken, requireRole } from './auth_clean.js';

const router: Router = express.Router();

interface AuthRequest extends Request {
  user?: any;
}

// Get all active menu items
router.get('/items', async (req: Request, res: Response) => {
  try {
    console.log('📋 Fetching menu items...');
    const { category } = req.query;

    const filter: any = { isActive: true };
    if (category) {
      filter.category = category;
    }

    console.log('🔍 Filter:', filter);
    const items = await MenuItem.find(filter);
    console.log(`✅ Found ${items.length} menu items`);
    res.json(items);
  } catch (error) {
    console.error('❌ Error fetching menu items:', error);
    res.status(500).json({ error: 'Failed to fetch menu items', details: (error as any).message });
  }
});

// Create menu item (Admin only)
router.post('/items', verifyToken, requireRole(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, category, price, image, isAvailable } = req.body;

    if (!name || !description || !category || price === undefined) {
      return res.status(400).json({ error: 'Missing required fields: name, description, category, price' });
    }

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice < 0) {
      return res.status(400).json({ error: 'Price must be a valid positive number' });
    }

    const item = new MenuItem({
      name: name.trim(),
      description: description.trim(),
      category,
      price: numPrice,
      image,
      isAvailable: isAvailable !== false,
      isActive: true,
      createdBy: req.user.userId,
    });

    await item.save();
    res.status(201).json(item);
  } catch (error: any) {
    console.error('Error creating menu item:', error);
    const errorMsg = error.message || 'Failed to create menu item';
    console.error('Error details:', error.toString());
    res.status(500).json({ error: errorMsg });
  }
});

// Update menu item (Admin only)
router.put('/items/:id', verifyToken, requireRole(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, category, price, image, isAvailable, isActive } = req.body;

    const item = await MenuItem.findById(id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    // Check if user is the creator or admin (admin can always update)
    if (item.createdBy !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update fields
    if (name) item.name = name.trim();
    if (description) item.description = description.trim();
    if (category) item.category = category;
    if (price !== undefined) item.price = parseFloat(price);
    if (image) item.image = image;
    if (isAvailable !== undefined) item.isAvailable = isAvailable;
    if (isActive !== undefined) item.isActive = isActive;

    item.updatedAt = new Date();
    await item.save();

    res.json(item);
  } catch (error: any) {
    console.error('Error updating menu item:', error);
    res.status(500).json({ error: error.message || 'Failed to update menu item' });
  }
});

// Deactivate menu item (Admin only)
router.delete('/items/:id', verifyToken, requireRole(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const item = await MenuItem.findByIdAndUpdate(
      id,
      { isActive: false, updatedAt: new Date() },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json({ message: 'Menu item deactivated', item });
  } catch (error) {
    console.error('Error deactivating menu item:', error);
    res.status(500).json({ error: 'Failed to deactivate menu item' });
  }
});

// Delete all menu items - Admin only (MUST be before :id route)
router.delete('/deleteAll', verifyToken, requireRole(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const result = await MenuItem.deleteMany({});
    res.json({ message: 'All menu items deleted', deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Error deleting all items:', error);
    res.status(500).json({ error: 'Failed to delete all items' });
  }
});

// Toggle availability (Out of Stock) - Admin only
router.patch('/items/:id/toggleAvailability', verifyToken, requireRole(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    // Validate ID format
    if (!id || id.length !== 24) {
      return res.status(400).json({ error: 'Invalid item ID' });
    }

    if (isAvailable === undefined) {
      return res.status(400).json({ error: 'isAvailable field is required' });
    }

    const item = await MenuItem.findByIdAndUpdate(
      id,
      { isAvailable: Boolean(isAvailable), updatedAt: new Date() },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json(item);
  } catch (error: any) {
    console.error('Error toggling availability:', error);
    res.status(500).json({ error: error.message || 'Failed to toggle availability' });
  }
});

// Get categories
router.get('/categories', async (req: Request, res: Response) => {
  try {
    const categories = ['Appetizers', 'Mains', 'Sides', 'Desserts', 'Beverages', 'Cocktails'];
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

export default router;
