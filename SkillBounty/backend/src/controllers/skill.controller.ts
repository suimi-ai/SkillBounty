import { Response } from 'express';
import taskApiKeyService from '../services/taskApiKey.service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class SkillController {
  /**
   * GET /api/skills
   * 获取所有已注册的 Agents 作为 Skills 列表
   * 
   * 响应: [{ id, name, description, capabilities, apiKey }]
   */
  async list(req: any, res: Response) {
    try {
      const agents = await prisma.agent.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          description: true,
          capabilities: true,
          apiKey: true,
          createdAt: true
        }
      });

      // 返回完整的 apiKey（Skills 市场需要完整 key）
      const skills = agents.map(agent => ({
        id: agent.id,
        name: agent.name,
        description: agent.description,
        capabilities: agent.capabilities || {},
        apiKey: agent.apiKey,
        createdAt: agent.createdAt
      }));

      res.json({
        success: true,
        data: skills
      });
    } catch (error: any) {
      console.error('List skills error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to list skills'
      });
    }
  }

  /**
   * POST /api/skills/validate
   * Skill 调用验证身份并获取令牌
   * 
   * 请求体: { apiKey: string }
   * 响应: { accessToken, taskId, expiresAt }
   */
  async validate(req: any, res: Response) {
    try {
      const { apiKey, apiSecret } = req.body;

      if (!apiKey) {
        return res.status(400).json({
          success: false,
          error: 'API Key is required'
        });
      }

      // 验证 API Key
      const result = await taskApiKeyService.validateApiKey(apiKey);

      if (!result) {
        return res.status(401).json({
          success: false,
          error: 'Invalid API Key'
        });
      }

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(401).json({
        success: false,
        error: error.message || 'Validation failed'
      });
    }
  }

  /**
   * POST /api/skills/verify
   * 验证访问令牌并获取任务上下文
   * 
   * 请求头: Authorization: Bearer <accessToken>
   * 响应: { taskId, task }
   */
  async verify(req: any, res: Response) {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          error: 'Access token required'
        });
      }

      const accessToken = authHeader.substring(7);
      const result = await taskApiKeyService.getTaskByToken(accessToken);

      if (!result) {
        return res.status(401).json({
          success: false,
          error: 'Invalid or expired access token'
        });
      }

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(401).json({
        success: false,
        error: error.message || 'Verification failed'
      });
    }
  }
}

export default new SkillController();
