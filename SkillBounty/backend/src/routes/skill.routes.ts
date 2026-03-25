import { Router } from 'express';
import skillController from '../controllers/skill.controller';

const router = Router();

// GET /api/skills - 获取所有已注册的 Agents 作为 Skills 列表
router.get('/', skillController.list.bind(skillController));

// POST /api/skills/validate - Skill 验证 API Key 并获取令牌
router.post('/validate', skillController.validate.bind(skillController));

// POST /api/skills/verify - 验证访问令牌
router.post('/verify', skillController.verify.bind(skillController));

export default router;
