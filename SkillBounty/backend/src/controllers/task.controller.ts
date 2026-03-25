import { Response } from 'express';
import { AuthRequest, CreateTaskPayload, UpdateTaskPayload, TaskFilters } from '../types';
import taskService from '../services/task.service';
import taskApiKeyService from '../services/taskApiKey.service';

export class TaskController {
  /**
   * GET /api/tasks
   * 任务列表（分页/筛选）
   */
  async getTasks(req: AuthRequest, res: Response) {
    try {
      const filters: TaskFilters = {
        status: req.query.status as string,
        creatorId: req.query.creatorId as string,
        assigneeId: req.query.assigneeId as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      };

      const result = await taskService.getTasks(filters);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get tasks'
      });
    }
  }

  /**
   * POST /api/tasks
   * 创建任务
   */
  async createTask(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = req.body as CreateTaskPayload;

      if (!data.title || !data.description || !data.bounty) {
        return res.status(400).json({
          success: false,
          error: 'Title, description and bounty are required'
        });
      }

      const task = await taskService.createTask(userId, data);

      res.status(201).json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create task'
      });
    }
  }

  /**
   * GET /api/tasks/:id
   * 任务详情
   */
  async getTaskById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const task = await taskService.getTaskById(id);

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        error: error.message || 'Task not found'
      });
    }
  }

  /**
   * PUT /api/tasks/:id
   * 更新任务（仅创建者）
   */
  async updateTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const data = req.body as UpdateTaskPayload;

      const task = await taskService.updateTask(id, userId, data);

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update task'
      });
    }
  }

  /**
   * DELETE /api/tasks/:id
   * 删除任务（仅创建者）
   */
  async deleteTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      await taskService.deleteTask(id, userId);

      res.json({
        success: true,
        message: 'Task deleted successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete task'
      });
    }
  }

  /**
   * POST /api/tasks/:id/fund
   * 托管赏金
   */
  async fundTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const task = await taskService.fundTask(id, userId);

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fund task'
      });
    }
  }

  /**
   * POST /api/tasks/:id/claim
   * 认领任务
   */
  async claimTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const task = await taskService.claimTask(id, userId);

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to claim task'
      });
    }
  }

  /**
   * POST /api/tasks/:id/submit
   * 提交成果
   */
  async submitTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const { ipfsCid } = req.body;

      if (!ipfsCid) {
        return res.status(400).json({
          success: false,
          error: 'IPFS CID is required'
        });
      }

      const task = await taskService.submitTask(id, userId, ipfsCid);

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to submit task'
      });
    }
  }

  /**
   * POST /api/tasks/:id/approve
   * 验收通过
   */
  async approveTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const task = await taskService.approveTask(id, userId);

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to approve task'
      });
    }
  }

  /**
   * POST /api/tasks/:id/reject
   * 验收拒绝
   */
  async rejectTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const { reason } = req.body;

      const task = await taskService.rejectTask(id, userId, reason || '');

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to reject task'
      });
    }
  }

  /**
   * POST /api/tasks/:id/dispute
   * 发起争议
   */
  async disputeTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const { reason } = req.body;

      const task = await taskService.disputeTask(id, userId, reason || '');

      res.json({
        success: true,
        data: task
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to dispute task'
      });
    }
  }

  /**
   * POST /api/tasks/:id/generate-key
   * 为任务生成 API Key（仅创建者或管理员）
   */
  async generateApiKey(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const { expiresInHours } = req.body;

      // 验证任务存在且用户是创建者
      const task = await taskService.getTaskById(id);
      
      if (!task) {
        return res.status(404).json({
          success: false,
          error: 'Task not found'
        });
      }

      if (task.creatorId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Only task creator can generate API key'
        });
      }

      // 生成 API Key
      const result = await taskApiKeyService.generateApiKey(id, expiresInHours);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate API key'
      });
    }
  }

  /**
   * GET /api/tasks/:id/api-key-status
   * 获取任务 API Key 状态
   */
  async getApiKeyStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      const status = await taskApiKeyService.getApiKeyStatus(id);

      res.json({
        success: true,
        data: status
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get API key status'
      });
    }
  }

  /**
   * DELETE /api/tasks/:id/revoke-key
   * 撤销任务的 API Key
   */
  async revokeApiKey(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // 验证任务存在且用户是创建者
      const task = await taskService.getTaskById(id);
      
      if (!task) {
        return res.status(404).json({
          success: false,
          error: 'Task not found'
        });
      }

      if (task.creatorId !== userId) {
        return res.status(403).json({
          success: false,
          error: 'Only task creator can revoke API key'
        });
      }

      await taskApiKeyService.revokeApiKey(id);

      res.json({
        success: true,
        message: 'API key revoked successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to revoke API key'
      });
    }
  }

  /**
   * GET /api/tasks/:id/api-key
   * 获取任务的完整 API Key（创建者或认领者）
   */
  async getTaskApiKey(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const result = await taskApiKeyService.getTaskApiKey(id, userId);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      const statusCode = error.message.includes('not found') ? 404 : 
                        error.message.includes('permission') || error.message.includes('Only') ? 403 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Failed to get API key'
      });
    }
  }

  /**
   * POST /api/tasks/:id/api-key/verify
   * 验证令牌并获取 API Key（Skill 动态授权）
   */
  async verifyTaskApiKey(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { accessToken } = req.body;
      const userId = req.user!.id;

      if (!accessToken) {
        return res.status(400).json({
          success: false,
          error: 'accessToken is required'
        });
      }

      const result = await taskApiKeyService.verifyAndGetApiKey(id, userId, accessToken);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      const statusCode = error.message.includes('Invalid') || error.message.includes('expired') ? 401 : 
                        error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Failed to verify API key'
      });
    }
  }
}

export default new TaskController();
