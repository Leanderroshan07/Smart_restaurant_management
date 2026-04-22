import { Router, Request, Response } from 'express';
import { Order } from '../models/Order.js';
import Table from '../models/Table.js';
import { MenuItem } from '../models/MenuItem.js';
import { updateDailyMetrics } from '../utils/metrics.js';
import authMiddleware from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = Router();

// Get all orders (admin only)
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    // Check if user is admin
    const user = req.user as any;
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized - Admin only' });
    }

    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get user's orders
router.get('/user/my-orders', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const orders = await Order.find({ userId: user.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get single order
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    // Attach customer info if available
    const orderObj: any = order.toObject ? order.toObject() : order;
    if (order.userId) {
      try {
        const user = await User.findById(order.userId).select('name email phone customerCode');
        if (user) {
          orderObj.customer = {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            customerCode: user.customerCode,
          };
        }
      } catch (err) {
        console.error('Error fetching customer for order:', err);
      }
    }

    res.json(orderObj);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// Create new order
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { items, tableId, notes } = req.body;

    // Validate input
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items required' });
    }

    if (!tableId) {
      return res.status(400).json({ error: 'Table selection required' });
    }

    // Check if table exists and is available
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    if (table.status !== 'available') {
      return res.status(400).json({ error: 'Table is not available' });
    }

    // Fetch menu items to verify and get prices
    const menuItemIds = items.map((i: any) => i.menuItemId);
    console.log('Fetching menu items with IDs:', menuItemIds);
    
    const menuItems = await MenuItem.find({ _id: { $in: menuItemIds } });
    console.log('Found menu items:', menuItems.length);

    if (menuItems.length !== items.length) {
      return res.status(400).json({ error: 'Some menu items not found' });
    }

    // Build order items with proper prices
    let totalAmount = 0;
    const orderItems = items.map((item: any) => {
      const menuItem = menuItems.find((m) => m._id.toString() === item.menuItemId);
      if (!menuItem) {
        throw new Error(`Menu item ${item.menuItemId} not found`);
      }

      const price = menuItem.price;
      const itemTotal = price * item.quantity;
      totalAmount += itemTotal;

      return {
        menuItemId: item.menuItemId,
        name: menuItem.name,
        quantity: item.quantity,
        price,
        totalPrice: itemTotal,
      };
    });

    // Create order
    const order = new Order({
      orderNumber: `ORD-${Date.now()}`,
      userId: user.userId,
      tableId,
      items: orderItems,
      totalAmount,
      status: 'pending',
      orderType: 'dine-in',
      notes: notes || '',
    });

    await order.save();

    // Reserve table
    await Table.findByIdAndUpdate(
      tableId,
      {
        status: 'reserved',
        currentOrderId: order._id.toString(),
      }
    );

    // Update daily metrics
    await updateDailyMetrics();

    res.status(201).json(order);
  } catch (error: any) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: error.message || 'Failed to create order' });
  }
});

// Update order status (admin only)
router.patch('/:id/status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized - Admin only' });
    }

    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // If order is served or completed, release the table
    if ((status === 'served' || status === 'completed') && order.tableId) {
      await Table.findByIdAndUpdate(
        order.tableId,
        {
          status: 'available',
          currentOrderId: null,
        }
      );
    }

    // Update daily metrics
    await updateDailyMetrics();

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// Cancel order
router.patch('/:id/cancel', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check authorization (user who created order or admin)
    if (order.userId !== user.userId && user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    order.status = 'cancelled';
    await order.save();

    // Release the table
    if (order.tableId) {
      await Table.findByIdAndUpdate(
        order.tableId,
        {
          status: 'available',
          currentOrderId: null,
        }
      );
    }

    // Update daily metrics
    await updateDailyMetrics();

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

export default router;
