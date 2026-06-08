import { Router } from 'express';
import { getAllNotifications, getPriorityInbox, markAsRead } from '../controllers/notificationController';

const router = Router();

router.get('/', getAllNotifications);
router.get('/priority', getPriorityInbox);
router.patch('/:id/read', markAsRead);

export default router;
