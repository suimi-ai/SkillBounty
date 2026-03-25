import prisma from '../config/database';
import { TaskStatus, OrderType, OrderStatus } from '@prisma/client';
import { CreateTaskPayload, UpdateTaskPayload, TaskFilters, PaginatedResponse } from '../types';

export class TaskService {
  /**
   * 创建任务
   */
  async createTask(creatorId: string, data: CreateTaskPayload) {
    return prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        requirements: data.requirements,
        bounty: parseFloat(data.bounty),
        currency: data.currency || 'USDT',
        deadline: data.deadline ? new Date(data.deadline) : null,
        creatorId,
        status: TaskStatus.CREATED,
      },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }

  /**
   * 任务列表（分页/筛选）
   */
  async getTasks(filters: TaskFilters): Promise<PaginatedResponse<any>> {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.creatorId) {
      where.creatorId = filters.creatorId;
    }
    if (filters.assigneeId) {
      where.assigneeId = filters.assigneeId;
    }

    const [items, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          creator: {
            select: {
              id: true,
              walletAddress: true,
              username: true,
              avatar: true,
            }
          },
          assignee: {
            select: {
              id: true,
              walletAddress: true,
              username: true,
              avatar: true,
            }
          }
        }
      }),
      prisma.task.count({ where })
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
   * 获取任务详情
   */
  async getTaskById(taskId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        },
        assignee: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        },
        orders: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  /**
   * 更新任务（仅创建者）
   */
  async updateTask(taskId: string, userId: string, data: UpdateTaskPayload) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.creatorId !== userId) {
      throw new Error('Not authorized to update this task');
    }
    // 已开始的任务不能修改
    if (task.status !== TaskStatus.CREATED && task.status !== TaskStatus.FUNDED) {
      throw new Error('Task cannot be updated in current status');
    }

    const updateData: any = {};
    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.requirements) updateData.requirements = data.requirements;
    if (data.bounty) updateData.bounty = parseFloat(data.bounty);
    if (data.currency) updateData.currency = data.currency;
    if (data.deadline) updateData.deadline = new Date(data.deadline);

    return prisma.task.update({
      where: { id: taskId },
      data: updateData,
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }

  /**
   * 删除任务（仅创建者）
   */
  async deleteTask(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.creatorId !== userId) {
      throw new Error('Not authorized to delete this task');
    }
    // 只有 CREATED 状态可以删除
    if (task.status !== TaskStatus.CREATED) {
      throw new Error('Only created tasks can be deleted');
    }

    await prisma.task.delete({ where: { id: taskId } });
    return { success: true };
  }

  /**
   * 托管赏金 (Fund)
   * 状态流转: CREATED -> FUNDED
   */
  async fundTask(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.creatorId !== userId) {
      throw new Error('Only task creator can fund');
    }
    if (task.status !== TaskStatus.CREATED) {
      throw new Error('Task is not in CREATED status');
    }

    // MVP: 模拟链上交易，生成随机 tx_hash
    const txHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;

    // 创建订单
    await prisma.order.create({
      data: {
        taskId,
        type: OrderType.FUND,
        amount: task.bounty,
        txHash,
        status: OrderStatus.CONFIRMED,
      }
    });

    // 更新任务状态
    return prisma.task.update({
      where: { id: taskId },
      data: { status: TaskStatus.FUNDED },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }

  /**
   * 认领任务 (Claim)
   * 状态流转: FUNDED -> ASSIGNED
   */
  async claimTask(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.status !== TaskStatus.FUNDED) {
      throw new Error('Task is not available for claiming');
    }
    if (task.creatorId === userId) {
      throw new Error('Creator cannot claim own task');
    }
    if (task.assigneeId) {
      throw new Error('Task already assigned');
    }

    // 更新任务状态
    return prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.ASSIGNED,
        assigneeId: userId
      },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        },
        assignee: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }

  /**
   * 提交成果 (Submit)
   * 状态流转: ASSIGNED -> SUBMITTED
   */
  async submitTask(taskId: string, userId: string, ipfsCid: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.status !== TaskStatus.ASSIGNED) {
      throw new Error('Task is not in ASSIGNED status');
    }
    if (task.assigneeId !== userId) {
      throw new Error('Only assignee can submit');
    }

    // MVP: 模拟提交，保存 IPFS CID
    return prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.SUBMITTED,
        ipfsCid
      },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        },
        assignee: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }

  /**
   * 验收通过 (Approve)
   * 状态流转: SUBMITTED -> APPROVED
   */
  async approveTask(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.status !== TaskStatus.SUBMITTED) {
      throw new Error('Task is not in SUBMITTED status');
    }
    if (task.creatorId !== userId) {
      throw new Error('Only creator can approve');
    }

    // MVP: 模拟释放资金
    const txHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;

    await prisma.order.create({
      data: {
        taskId,
        type: OrderType.RELEASE,
        amount: task.bounty,
        txHash,
        status: OrderStatus.CONFIRMED,
      }
    });

    return prisma.task.update({
      where: { id: taskId },
      data: { status: TaskStatus.APPROVED },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        },
        assignee: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }

  /**
   * 验收拒绝 (Reject)
   * 状态流转: SUBMITTED -> ASSIGNED (重新分配)
   */
  async rejectTask(taskId: string, userId: string, reason: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.status !== TaskStatus.SUBMITTED) {
      throw new Error('Task is not in SUBMITTED status');
    }
    if (task.creatorId !== userId) {
      throw new Error('Only creator can reject');
    }

    // 回到 ASSIGNED 状态，允许重新提交
    return prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.ASSIGNED,
        // 清空 ipfsCid 表示需要重新提交
        ipfsCid: null
      },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        },
        assignee: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }

  /**
   * 发起争议 (Dispute)
   * 状态流转: SUBMITTED/ASSIGNED -> DISPUTED
   */
  async disputeTask(taskId: string, userId: string, reason: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    
    if (!task) {
      throw new Error('Task not found');
    }
    if (task.status !== TaskStatus.SUBMITTED && task.status !== TaskStatus.ASSIGNED) {
      throw new Error('Task cannot be disputed in current status');
    }
    if (task.creatorId !== userId && task.assigneeId !== userId) {
      throw new Error('Only task participants can dispute');
    }

    return prisma.task.update({
      where: { id: taskId },
      data: { status: TaskStatus.DISPUTED },
      include: {
        creator: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        },
        assignee: {
          select: {
            id: true,
            walletAddress: true,
            username: true,
            avatar: true,
          }
        }
      }
    });
  }
}

export default new TaskService();
