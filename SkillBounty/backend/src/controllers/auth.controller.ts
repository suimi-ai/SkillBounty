import { Response } from 'express';
import { AuthRequest, WalletLoginPayload } from '../types';
import authService from '../services/auth.service';

export class AuthController {
  /**
   * POST /api/auth/wallet/login
   * 钱包登录
   */
  async walletLogin(req: AuthRequest, res: Response) {
    try {
      const { walletAddress } = req.body as WalletLoginPayload;

      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address is required'
        });
      }

      const result = await authService.walletLogin(walletAddress);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Login failed'
      });
    }
  }

  /**
   * POST /api/auth/wallet/bind
   * 绑定邮箱/手机
   */
  async bindEmail(req: AuthRequest, res: Response) {
    try {
      const { email } = req.body;
      const userId = req.user!.id;

      if (!email) {
        return res.status(400).json({
          success: false,
          error: 'Email is required'
        });
      }

      const result = await authService.bindEmail(userId, email);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Bind failed'
      });
    }
  }
}

export default new AuthController();
