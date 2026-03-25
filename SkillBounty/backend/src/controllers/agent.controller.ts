import { Response } from 'express';
import { AuthRequest } from '../types';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

export interface CreateAgentPayload {
  name: string;
  description?: string;
  capabilities?: Record<string, any>;
  callsLimit?: number;
}

export interface UpdateAgentPayload {
  name?: string;
  description?: string;
  capabilities?: Record<string, any>;
  callsLimit?: number;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
}

export class AgentController {
  /**
   * POST /api/agents/register
   * 注册新 Agent
   */
  async register(req: AuthRequest, res: Response) {
    try {
      const { name, description, capabilities, callsLimit } = req.body as CreateAgentPayload;
      const walletAddress = req.user?.walletAddress;

      if (!walletAddress) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      if (!name) {
        return res.status(400).json({
          success: false,
          error: 'Agent name is required'
        });
      }

      // 确保用户存在
      const user = await prisma.user.findUnique({
        where: { walletAddress }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // 生成 API Key 和 Secret
      const apiKey = `ag_${crypto.randomBytes(16).toString('hex')}`;
      const apiSecret = crypto.randomBytes(32).toString('hex');

      const agent = await prisma.agent.create({
        data: {
          name,
          description,
          ownerWallet: walletAddress,
          apiKey,
          apiSecret,
          capabilities: capabilities || {},
          callsLimit: callsLimit || 1000
        }
      });

      // 返回完整密钥（仅此一次）
      res.status(201).json({
        success: true,
        data: {
          id: agent.id,
          name: agent.name,
          description: agent.description,
          apiKey: agent.apiKey,
          apiSecret: agent.apiSecret,
          callsLimit: agent.callsLimit,
          callsUsed: agent.callsUsed,
          status: agent.status,
          capabilities: agent.capabilities,
          createdAt: agent.createdAt
        }
      });
    } catch (error: any) {
      console.error('Register agent error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to register agent'
      });
    }
  }

  /**
   * GET /api/agents
   * 列出用户的所有 Agent
   */
  async list(req: AuthRequest, res: Response) {
    try {
      const walletAddress = req.user?.walletAddress;

      if (!walletAddress) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      const agents = await prisma.agent.findMany({
        where: { ownerWallet: walletAddress },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          description: true,
          apiKey: true,
          callsUsed: true,
          callsLimit: true,
          status: true,
          capabilities: true,
          createdAt: true,
          updatedAt: true
        }
      });

      // 隐藏完整 apiSecret，只显示前4位
      const maskedAgents = agents.map(agent => ({
        ...agent,
        apiKey: agent.apiKey ? `${agent.apiKey.slice(0, 8)}...` : null
      }));

      res.json({
        success: true,
        data: maskedAgents
      });
    } catch (error: any) {
      console.error('List agents error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to list agents'
      });
    }
  }

  /**
   * GET /api/agents/:id
   * 获取 Agent 详情
   */
  async get(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const walletAddress = req.user?.walletAddress;

      if (!walletAddress) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      const agent = await prisma.agent.findFirst({
        where: {
          id,
          ownerWallet: walletAddress
        }
      });

      if (!agent) {
        return res.status(404).json({
          success: false,
          error: 'Agent not found'
        });
      }

      res.json({
        success: true,
        data: {
          id: agent.id,
          name: agent.name,
          description: agent.description,
          apiKey: agent.apiKey,
          callsUsed: agent.callsUsed,
          callsLimit: agent.callsLimit,
          status: agent.status,
          capabilities: agent.capabilities,
          createdAt: agent.createdAt,
          updatedAt: agent.updatedAt
        }
      });
    } catch (error: any) {
      console.error('Get agent error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get agent'
      });
    }
  }

  /**
   * PUT /api/agents/:id
   * 更新 Agent
   */
  async update(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, description, capabilities, callsLimit, status } = req.body as UpdateAgentPayload;
      const walletAddress = req.user?.walletAddress;

      if (!walletAddress) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      const agent = await prisma.agent.findFirst({
        where: {
          id,
          ownerWallet: walletAddress
        }
      });

      if (!agent) {
        return res.status(404).json({
          success: false,
          error: 'Agent not found'
        });
      }

      const updated = await prisma.agent.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(capabilities && { capabilities }),
          ...(callsLimit && { callsLimit }),
          ...(status && { status })
        }
      });

      res.json({
        success: true,
        data: {
          id: updated.id,
          name: updated.name,
          description: updated.description,
          callsUsed: updated.callsUsed,
          callsLimit: updated.callsLimit,
          status: updated.status,
          capabilities: updated.capabilities,
          updatedAt: updated.updatedAt
        }
      });
    } catch (error: any) {
      console.error('Update agent error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update agent'
      });
    }
  }

  /**
   * DELETE /api/agents/:id
   * 删除 Agent
   */
  async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const walletAddress = req.user?.walletAddress;

      if (!walletAddress) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      const agent = await prisma.agent.findFirst({
        where: {
          id,
          ownerWallet: walletAddress
        }
      });

      if (!agent) {
        return res.status(404).json({
          success: false,
          error: 'Agent not found'
        });
      }

      await prisma.agent.delete({
        where: { id }
      });

      res.json({
        success: true,
        message: 'Agent deleted successfully'
      });
    } catch (error: any) {
      console.error('Delete agent error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete agent'
      });
    }
  }

  /**
   * POST /api/agents/:id/regenerate-key
   * 重新生成 API Key
   */
  async regenerateKey(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const walletAddress = req.user?.walletAddress;

      if (!walletAddress) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      const agent = await prisma.agent.findFirst({
        where: {
          id,
          ownerWallet: walletAddress
        }
      });

      if (!agent) {
        return res.status(404).json({
          success: false,
          error: 'Agent not found'
        });
      }

      // 生成新的 API Key 和 Secret
      const apiKey = `ag_${crypto.randomBytes(16).toString('hex')}`;
      const apiSecret = crypto.randomBytes(32).toString('hex');

      const updated = await prisma.agent.update({
        where: { id },
        data: {
          apiKey,
          apiSecret
        }
      });

      res.json({
        success: true,
        data: {
          id: updated.id,
          name: updated.name,
          apiKey: updated.apiKey,
          apiSecret: updated.apiSecret
        }
      });
    } catch (error: any) {
      console.error('Regenerate key error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to regenerate key'
      });
    }
  }
}

export default new AgentController();
