import prisma from '../config/database';
import { generateToken } from '../utils/jwt.util';
import { v4 as uuidv4 } from 'uuid';

export class AuthService {
  /**
   * 钱包登录 - MVP 简化版
   * MVP 阶段：直接用钱包地址登录，无需真实签名验证
   * 后续：需要实现真实的钱包签名验证逻辑
   */
  async walletLogin(walletAddress: string) {
    // 统一小写处理
    const normalizedAddress = walletAddress.toLowerCase();
    
    // 查找或创建用户
    let user = await prisma.user.findUnique({
      where: { walletAddress: normalizedAddress }
    });

    if (!user) {
      // MVP 阶段：自动创建用户
      user = await prisma.user.create({
        data: {
          walletAddress: normalizedAddress,
          username: `User_${normalizedAddress.slice(0, 8)}`,
        }
      });
    }

    // 生成 JWT token
    const token = generateToken({
      id: user.id,
      walletAddress: user.walletAddress,
      role: user.role
    });

    return {
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        reputation: user.reputation,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token
    };
  }

  /**
   * 绑定邮箱/手机 - MVP 阶段暂不实现
   */
  async bindEmail(userId: string, email: string) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error('Email already in use');
    }

    return prisma.user.update({
      where: { id: userId },
      data: { email },
      select: {
        id: true,
        walletAddress: true,
        username: true,
        email: true,
        avatar: true,
        reputation: true,
        role: true,
      }
    });
  }
}

export default new AuthService();
