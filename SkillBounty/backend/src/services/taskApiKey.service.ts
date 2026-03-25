import { PrismaClient, TaskApiKey, ApiKeyStatus } from '@prisma/client';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '../utils/jwt.util';

const prisma = new PrismaClient();

export class TaskApiKeyService {
  /**
   * 为任务生成 API Key
   */
  async generateApiKey(taskId: string, expiresInHours?: number): Promise<{ apiKey: string; apiSecret: string }> {
    // 检查任务是否存在
    const task = await prisma.task.findUnique({
      where: { id: taskId }
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // 删除旧的 API Key（如果存在）
    await prisma.taskApiKey.deleteMany({
      where: { taskId }
    });

    // 生成新的 API Key 和 Secret
    const apiKey = `task_${uuidv4().replace(/-/g, '')}`;
    const apiSecret = uuidv4();

    // 计算过期时间
    const expiresAt = expiresInHours 
      ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000) 
      : null;

    // 创建 API Key 记录
    await prisma.taskApiKey.create({
      data: {
        taskId,
        apiKey,
        apiSecret,
        expiresAt,
        status: ApiKeyStatus.ACTIVE
      }
    });

    return { apiKey, apiSecret };
  }

  /**
   * 验证 API Key 并生成访问令牌
   */
  async validateApiKey(apiKey: string): Promise<{ accessToken: string; taskId: string; expiresAt: Date | null } | null> {
    const apiKeyRecord = await prisma.taskApiKey.findUnique({
      where: { apiKey },
      include: { task: true }
    });

    if (!apiKeyRecord) {
      return null;
    }

    // 检查状态
    if (apiKeyRecord.status !== ApiKeyStatus.ACTIVE) {
      throw new Error('API Key is not active');
    }

    // 检查过期时间
    if (apiKeyRecord.expiresAt && new Date() > apiKeyRecord.expiresAt) {
      // 更新状态为过期
      await prisma.taskApiKey.update({
        where: { id: apiKeyRecord.id },
        data: { status: ApiKeyStatus.EXPIRED }
      });
      throw new Error('API Key has expired');
    }

    // 生成访问令牌
    const accessToken = `tok_${uuidv4().replace(/-/g, '')}_${Date.now()}`;

    // 更新记录
    await prisma.taskApiKey.update({
      where: { id: apiKeyRecord.id },
      data: {
        accessToken,
        lastUsedAt: new Date()
      }
    });

    return {
      accessToken,
      taskId: apiKeyRecord.taskId,
      expiresAt: apiKeyRecord.expiresAt
    };
  }

  /**
   * 通过访问令牌获取任务信息
   */
  async getTaskByToken(accessToken: string): Promise<{ taskId: string; task: any } | null> {
    const apiKeyRecord = await prisma.taskApiKey.findUnique({
      where: { accessToken },
      include: { task: true }
    });

    if (!apiKeyRecord || apiKeyRecord.status !== ApiKeyStatus.ACTIVE) {
      return null;
    }

    // 检查过期
    if (apiKeyRecord.expiresAt && new Date() > apiKeyRecord.expiresAt) {
      return null;
    }

    // 更新最后使用时间
    await prisma.taskApiKey.update({
      where: { id: apiKeyRecord.id },
      data: { lastUsedAt: new Date() }
    });

    return {
      taskId: apiKeyRecord.taskId,
      task: apiKeyRecord.task
    };
  }

  /**
   * 撤销 API Key
   */
  async revokeApiKey(taskId: string): Promise<boolean> {
    const result = await prisma.taskApiKey.updateMany({
      where: { taskId },
      data: { status: ApiKeyStatus.REVOKED, accessToken: null }
    });

    return result.count > 0;
  }

  /**
   * 获取任务的 API Key 状态
   */
  async getApiKeyStatus(taskId: string): Promise<{ hasKey: boolean; status?: ApiKeyStatus; createdAt?: Date; expiresAt?: Date | null } | null> {
    const apiKey = await prisma.taskApiKey.findUnique({
      where: { taskId },
      select: {
        status: true,
        createdAt: true,
        expiresAt: true,
        lastUsedAt: true
      }
    });

    if (!apiKey) {
      return { hasKey: false };
    }

    return {
      hasKey: true,
      status: apiKey.status,
      createdAt: apiKey.createdAt,
      expiresAt: apiKey.expiresAt
    };
  }

  /**
   * 获取任务的完整 API Key（创建者或认领者）
   */
  async getTaskApiKey(taskId: string, userId: string): Promise<{
    apiKey: string;
    apiSecret: string;
    taskId: string;
    taskTitle: string;
    status: ApiKeyStatus;
    expiresAt: string | null;
  }> {
    // 获取任务
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: {
        id: true,
        title: true,
        creatorId: true,
        assigneeId: true
      }
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // 验证权限
    const isCreator = task.creatorId === userId;
    const isAssignee = task.assigneeId === userId;

    if (!isCreator && !isAssignee) {
      throw new Error('Only task creator or assignee can access the API key');
    }

    // 获取或创建 API Key
    let taskApiKey = await prisma.taskApiKey.findUnique({
      where: { taskId }
    });

    if (!taskApiKey) {
      // 自动创建 API Key
      const apiKey = `task_${uuidv4().replace(/-/g, '')}`;
      const apiSecret = uuidv4();

      taskApiKey = await prisma.taskApiKey.create({
        data: {
          taskId,
          apiKey,
          apiSecret,
          status: ApiKeyStatus.ACTIVE
        }
      });
    }

    // 检查状态
    if (taskApiKey.status === ApiKeyStatus.REVOKED) {
      throw new Error('API key has been revoked');
    }

    if (taskApiKey.status === ApiKeyStatus.EXPIRED && taskApiKey.expiresAt && taskApiKey.expiresAt < new Date()) {
      throw new Error('API key has expired');
    }

    // 更新最后使用时间
    await prisma.taskApiKey.update({
      where: { id: taskApiKey.id },
      data: { lastUsedAt: new Date() }
    });

    return {
      apiKey: taskApiKey.apiKey,
      apiSecret: taskApiKey.apiSecret,
      taskId: task.id,
      taskTitle: task.title,
      status: taskApiKey.status,
      expiresAt: taskApiKey.expiresAt?.toISOString() || null
    };
  }

  /**
   * 验证令牌并获取 API Key（Skill 动态授权）
   */
  async verifyAndGetApiKey(taskId: string, userId: string, accessToken: string): Promise<{
    apiKey: string;
    apiSecret: string;
    taskId: string;
    taskTitle: string;
  }> {
    // 验证 JWT 令牌
    let decoded: { id: string; walletAddress: string; role: string };
    try {
      decoded = verifyToken(accessToken);
    } catch {
      throw new Error('Invalid access token');
    }

    // 验证令牌属于请求者
    if (decoded.id !== userId) {
      throw new Error('Invalid access token');
    }

    // 获取任务
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: {
        id: true,
        title: true,
        creatorId: true,
        assigneeId: true
      }
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // 验证权限
    const isCreator = task.creatorId === userId;
    const isAssignee = task.assigneeId === userId;

    if (!isCreator && !isAssignee) {
      throw new Error('Invalid access token for this task');
    }

    // 获取 API Key
    const taskApiKey = await prisma.taskApiKey.findUnique({
      where: { taskId }
    });

    if (!taskApiKey) {
      throw new Error('API key not found for this task');
    }

    return {
      apiKey: taskApiKey.apiKey,
      apiSecret: taskApiKey.apiSecret,
      taskId: task.id,
      taskTitle: task.title
    };
  }
}

export default new TaskApiKeyService();
