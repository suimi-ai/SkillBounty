import { Router } from 'express';
import orderController from '../controllers/order.controller';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth.middleware';

const router = Router();

// GET /api/orders - 订单列表
router.get('/', optionalAuthMiddleware, orderController.getOrders.bind(orderController));

// GET /api/orders/:id - 订单详情
router.get('/:id', optionalAuthMiddleware, orderController.getOrderById.bind(orderController));

export default router;
