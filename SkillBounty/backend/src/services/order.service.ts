import prisma from '../config/database';
import { PaginatedResponse } from '../types';

export class OrderService {
  /**
   * 订单列表
   */
  async getOrders(filters: {
    taskId?: string;
    userId?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<any>> {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filters.taskId) {
      where.taskId = filters.taskId;
    }
    if (filters.userId) {
      where.task = {
        OR: [
          { creatorId: filters.userId },
          { assigneeId: filters.userId }
        ]
      };
    }

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          task: {
            select: {
              id: true,
              title: true,
              bounty: true,
              currency: true,
            }
          }
        }
      }),
      prisma.order.count({ where })
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * 订单详情
   */
  async getOrderById(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        task: {
          include: {
            creator: {
              select: {
                id: true,
                walletAddress: true,
                username: true,
              }
            },
            assignee: {
              select: {
                id: true,
                walletAddress: true,
                username: true,
              }
            }
          }
        }
      }
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  }
}

export default new OrderService();
