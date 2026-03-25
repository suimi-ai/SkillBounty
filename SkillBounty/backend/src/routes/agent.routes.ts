import { Router } from 'express';
import agentController from '../controllers/agent.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// POST /api/agents/register - 注册新 Agent（需认证）
router.post('/register', authMiddleware, agentController.register.bind(agentController));

// GET /api/agents - 列出用户的 Agent（需认证）
router.get('/', authMiddleware, agentController.list.bind(agentController));

// GET /api/agents/:id - 获取 Agent 详情（需认证）
router.get('/:id', authMiddleware, agentController.get.bind(agentController));

// PUT /api/agents/:id - 更新 Agent（需认证）
router.put('/:id', authMiddleware, agentController.update.bind(agentController));

// DELETE /api/agents/:id - 删除 Agent（需认证）
router.delete('/:id', authMiddleware, agentController.delete.bind(agentController));

// POST /api/agents/:id/regenerate-key - 重新生成 API Key（需认证）
router.post('/:id/regenerate-key', authMiddleware, agentController.regenerateKey.bind(agentController));

export default router;
