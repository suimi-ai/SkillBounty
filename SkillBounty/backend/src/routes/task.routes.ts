import { Router } from 'express';
import taskController from '../controllers/task.controller';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth.middleware';

const router = Router();

// GET /api/tasks - 任务列表（分页/筛选）
router.get('/', optionalAuthMiddleware, taskController.getTasks.bind(taskController));

// POST /api/tasks - 创建任务（需认证）
router.post('/', authMiddleware, taskController.createTask.bind(taskController));

// GET /api/tasks/:id - 任务详情
router.get('/:id', optionalAuthMiddleware, taskController.getTaskById.bind(taskController));

// PUT /api/tasks/:id - 更新任务（仅创建者）
router.put('/:id', authMiddleware, taskController.updateTask.bind(taskController));

// DELETE /api/tasks/:id - 删除任务（仅创建者）
router.delete('/:id', authMiddleware, taskController.deleteTask.bind(taskController));

// POST /api/tasks/:id/fund - 托管赏金
router.post('/:id/fund', authMiddleware, taskController.fundTask.bind(taskController));

// POST /api/tasks/:id/claim - 认领任务
router.post('/:id/claim', authMiddleware, taskController.claimTask.bind(taskController));

// POST /api/tasks/:id/submit - 提交成果
router.post('/:id/submit', authMiddleware, taskController.submitTask.bind(taskController));

// POST /api/tasks/:id/approve - 验收通过
router.post('/:id/approve', authMiddleware, taskController.approveTask.bind(taskController));

// POST /api/tasks/:id/reject - 验收拒绝
router.post('/:id/reject', authMiddleware, taskController.rejectTask.bind(taskController));

// POST /api/tasks/:id/dispute - 发起争议
router.post('/:id/dispute', authMiddleware, taskController.disputeTask.bind(taskController));

// POST /api/tasks/:id/generate-key - 为任务生成 API Key
router.post('/:id/generate-key', authMiddleware, taskController.generateApiKey.bind(taskController));

// GET /api/tasks/:id/api-key-status - 获取 API Key 状态
router.get('/:id/api-key-status', taskController.getApiKeyStatus.bind(taskController));

// DELETE /api/tasks/:id/revoke-key - 撤销 API Key
router.delete('/:id/revoke-key', authMiddleware, taskController.revokeApiKey.bind(taskController));

// GET /api/tasks/:id/api-key - 获取任务 API Key（需认证）- 完整密钥
router.get('/:id/api-key', authMiddleware, taskController.getTaskApiKey.bind(taskController));

// POST /api/tasks/:id/api-key/verify - 验证令牌获取 API Key（Skill 动态授权）
router.post('/:id/api-key/verify', authMiddleware, taskController.verifyTaskApiKey.bind(taskController));

export default router;
