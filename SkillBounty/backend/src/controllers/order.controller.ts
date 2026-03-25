import { Response } from 'express';
import { AuthRequest } from '../types';
import orderService from '../services/order.service';

export class OrderController {
  /**
   * GET /api/orders
   * 订单列表
   */
  async getOrders(req: AuthRequest, res: Response) {
    try {
      const filters = {
        taskId: req.query.taskId as string,
        userId: req.query.userId as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      };

      const result = await orderService.getOrders(filters);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get orders'
      });
    }
  }

  /**
   * GET /api/orders/:id
   * 订单详情
   */
  async getOrderById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const order = await orderService.getOrderById(id);

      res.json({
        success: true,
        data: order
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        error: error.message || 'Order not found'
      });
    }
  }
}

export default new OrderController();
