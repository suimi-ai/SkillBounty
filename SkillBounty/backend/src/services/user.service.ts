import prisma from '../config/database';

export class UserService {
  /**
   * 获取当前用户信息
   */
  async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        walletAddress: true,
        username: true,
        email: true,
        avatar: true,
        reputation: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * 更新当前用户资料
   */
  async updateCurrentUser(userId: string, data: {
    username?: string;
    email?: string;
    avatar?: string;
  }) {
    // 如果要更新邮箱，检查是否被占用
    if (data.email) {
      const existing = await prisma.user.findFirst({
        where: { email: data.email, NOT: { id: userId } }
      });
      if (existing) {
        throw new Error('Email already in use');
      }
    }

    return prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        walletAddress: true,
        username: true,
        email: true,
        avatar: true,
        reputation: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      }
    });
  }

  /**
   * 获取他人公开资料
   */
  async getPublicProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        walletAddress: true,
        username: true,
        avatar: true,
        reputation: true,
        role: true,
        createdAt: true,
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }
}

export default new UserService();
