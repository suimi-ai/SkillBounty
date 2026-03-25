import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    walletAddress: string;
    role: string;
  };
}

export interface WalletLoginPayload {
  walletAddress: string;
  signature: string;
  message: string;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  requirements: Record<string, any>;
  bounty: string;
  currency?: string;
  deadline?: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  requirements?: Record<string, any>;
  bounty?: string;
  currency?: string;
  deadline?: string;
}

export interface TaskFilters {
  status?: string;
  creatorId?: string;
  assigneeId?: string;
  page?: number;
  limit?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
