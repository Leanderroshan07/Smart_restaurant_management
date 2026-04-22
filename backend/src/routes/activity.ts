import { Router, Request, Response } from 'express';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

// Get all activity logs
router.get('/', async (req: Request, res: Response) => {
  try {
    const activities = await ActivityLog.find()
      .populate('orderId')
      .sort({ timestamp: -1 })
      .limit(100);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

// Get activities for specific order
router.get('/order/:orderId', async (req: Request, res: Response) => {
  try {
    const activities = await ActivityLog.find({
      orderId: req.params.orderId,
    }).sort({ timestamp: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

// Create activity log
router.post('/', async (req: Request, res: Response) => {
  try {
    const { orderId, action, description } = req.body;

    const activity = new ActivityLog({
      orderId,
      action,
      description,
    });

    await activity.save();
    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create activity log' });
  }
});

export default router;
