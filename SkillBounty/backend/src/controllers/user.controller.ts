import { Response } from 'express';
import { AuthRequest } from '../types';
import userService from '../services/user.service';

export class UserController {
  /**
   * GET /api/users/me
   * 获取当前用户信息
   */
  async getCurrentUser(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const user = await userService.getCurrentUser(userId);

      res.json({
        success: true,
        data: user
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get user'
      });
    }
  }

  /**
   * PUT /api/users/me
   * 更新当前用户资料
   */
  async updateCurrentUser(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { username, email, avatar } = req.body;

      const result = await userService.updateCurrentUser(userId, {
        username,
        email,
        avatar
      });

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update user'
      });
    }
  }

  /**
   * GET /api/users/:id
   * 获取他人公开资料
   */
  async getPublicProfile(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const user = await userService.getPublicProfile(id);

      res.json({
        success: true,
        data: user
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        error: error.message || 'User not found'
      });
    }
  }
}

export default new UserController();
