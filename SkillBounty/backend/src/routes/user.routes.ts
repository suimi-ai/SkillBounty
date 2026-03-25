import { Router } from 'express';
import userController from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// GET /api/users/me - 获取当前用户信息（需认证）
router.get('/me', authMiddleware, userController.getCurrentUser.bind(userController));

// PUT /api/users/me - 更新当前用户资料（需认证）
router.put('/me', authMiddleware, userController.updateCurrentUser.bind(userController));

// GET /api/users/:id - 获取他人公开资料
router.get('/:id', userController.getPublicProfile.bind(userController));

export default router;
