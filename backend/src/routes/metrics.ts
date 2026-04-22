import { Router, Request, Response } from 'express';
import { DailyMetrics } from '../models/DailyMetrics.js';
import { WeeklyRevenue } from '../models/WeeklyRevenue.js';
import { Order } from '../models/Order.js';

const router = Router();

// Get daily metrics
router.get('/daily', async (req: Request, res: Response) => {
  try {
    const metrics = await DailyMetrics.find().sort({ date: -1 });
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch daily metrics' });
  }
});

// Get today's metrics
router.get('/daily/today', async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const metrics = await DailyMetrics.findOne({ date: today });

    if (!metrics) {
      const newMetrics = new DailyMetrics({ date: today });
      await newMetrics.save();
      return res.json(newMetrics);
    }

    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch today metrics' });
  }
});

// Update daily metrics
router.put('/daily/:id', async (req: Request, res: Response) => {
  try {
    const metrics = await DailyMetrics.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!metrics) {
      return res.status(404).json({ error: 'Metrics not found' });
    }

    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update metrics' });
  }
});

// Get weekly revenue
router.get('/weekly', async (req: Request, res: Response) => {
  try {
    const revenue = await WeeklyRevenue.find().sort({ weekOf: -1 });
    res.json(revenue);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch weekly revenue' });
  }
});

// Get this week's stats including order count and revenue (must come BEFORE /weekly/this-week)
router.get('/weekly/this-week/stats', async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);

    // Days of week mapping
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Calculate stats for each day of the week
    const weeklyStats = [];
    
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(monday);
      dayDate.setDate(dayDate.getDate() + i);
      dayDate.setHours(0, 0, 0, 0);
      
      const nextDay = new Date(dayDate);
      nextDay.setDate(nextDay.getDate() + 1);
      nextDay.setHours(0, 0, 0, 0);

      // Count orders for this day
      const orderCount = await Order.countDocuments({
        createdAt: {
          $gte: dayDate,
          $lt: nextDay,
        },
        status: { $ne: 'cancelled' }, // Don't count cancelled orders
      });

      // Calculate revenue for this day
      const orders = await Order.find({
        createdAt: {
          $gte: dayDate,
          $lt: nextDay,
        },
        status: { $ne: 'cancelled' },
      });

      const revenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

      // Get the correct day name directly from getDay()
      const dayName = daysOfWeek[dayDate.getDay()];

      weeklyStats.push({
        day: dayName,
        date: dayDate.toISOString().split('T')[0],
        orderCount,
        revenue: Math.round(revenue * 100) / 100,
      });
    }

    res.json(weeklyStats);
  } catch (error) {
    console.error('Error fetching weekly stats:', error);
    res.status(500).json({ error: 'Failed to fetch weekly stats' });
  }
});

// Get this week's revenue
router.get('/weekly/this-week', async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);

    const revenue = await WeeklyRevenue.find({ weekOf: monday }).sort({
      dayOfWeek: 1,
    });

    res.json(revenue);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch this week revenue' });
  }
});

export default router;
