import { Router } from 'express';
import authController from '../controllers/auth.controller';

const router = Router();

// POST /api/auth/wallet/login - 钱包登录
router.post('/wallet/login', authController.walletLogin.bind(authController));

// POST /api/auth/wallet/bind - 绑定邮箱/手机（需认证）
router.post('/wallet/bind', authController.bindEmail.bind(authController));

export default router;
