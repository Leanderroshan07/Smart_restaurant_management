import { Router, Request, Response } from 'express';
import Table from '../models/Table.js';
import { Order } from '../models/Order.js';

const router = Router();

// Get all tables with status
router.get('/', async (req: Request, res: Response) => {
  try {
    let tables = await Table.find().sort({ tableNumber: 1 });

    // Auto-initialize tables if none exist
    if (tables.length === 0) {
      console.log('No tables found, initializing default 10 tables...');
      const defaultTables = [];
      for (let i = 1; i <= 10; i++) {
        const capacity = i <= 4 ? 2 : i <= 7 ? 4 : 6;
        defaultTables.push({
          tableNumber: i,
          capacity,
          status: 'available',
        });
      }
      await Table.insertMany(defaultTables);
      tables = await Table.find().sort({ tableNumber: 1 });
    }

    res.json(tables);
  } catch (error) {
    console.error('Failed to fetch tables:', error);
    res.status(500).json({ error: 'Failed to fetch tables', details: (error as any).message });
  }
});

// Get available tables only
router.get('/available', async (req: Request, res: Response) => {
  try {
    const tables = await Table.find({ status: 'available' }).sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch available tables' });
  }
});

// Get single table
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch table' });
  }
});

// Initialize tables (run once to seed default tables)
router.post('/init', async (req: Request, res: Response) => {
  try {
    const existingTables = await Table.countDocuments();
    if (existingTables > 0) {
      return res.json({ message: 'Tables already initialized' });
    }

    const tables = [];
    // Create 10 tables with varying capacities
    for (let i = 1; i <= 10; i++) {
      const capacity = i <= 4 ? 2 : i <= 7 ? 4 : 6;
      tables.push({
        tableNumber: i,
        capacity,
        status: 'available',
      });
    }

    await Table.insertMany(tables);
    res.status(201).json({ message: `Created ${tables.length} tables`, tables });
  } catch (error) {
    res.status(500).json({ error: 'Failed to initialize tables' });
  }
});

// Reserve table (when order is created)
router.patch('/:id/reserve', async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID required' });
    }

    const table = await Table.findByIdAndUpdate(
      req.params.id,
      {
        status: 'reserved',
        currentOrderId: orderId,
      },
      { new: true }
    );

    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    res.json(table);
  } catch (error) {
    res.status(500).json({ error: 'Failed to reserve table' });
  }
});

// Release table (when order is completed)
router.patch('/:id/release', async (req: Request, res: Response) => {
  try {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      {
        status: 'available',
        currentOrderId: null,
      },
      { new: true }
    );

    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    res.json(table);
  } catch (error) {
    res.status(500).json({ error: 'Failed to release table' });
  }
});

// Update table status
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;

    if (!['available', 'reserved', 'occupied'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    res.json(table);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update table' });
  }
});

export default router;
