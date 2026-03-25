const API_BASE_URL = '/api';

import type { Agent, Skill } from '../types';

// 状态映射：前端 <-> 后端
const STATUS_MAP = {
  // 前端 -> 后端
  pending: 'CREATED',
  in_progress: 'ASSIGNED', 
  completed: 'APPROVED',
  // 后端 -> 前端
  CREATED: 'pending',
  FUNDED: 'pending',
  ASSIGNED: 'in_progress',
  SUBMITTED: 'in_progress',
  APPROVED: 'completed',
  CLOSED: 'completed',
  DISPUTED: 'in_progress',
};

export interface BackendTask {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  bounty: string;
  currency: string;
  status: string;
  creatorId: string;
  assigneeId: string | null;
  ipfsCid: string | null;
  deadline: string;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: string;
    walletAddress: string;
    username: string | null;
  };
  assignee: {
    id: string;
    walletAddress: string;
    username: string | null;
  } | null;
}

export interface FrontendTask {
  id: string;
  title: string;
  description: string;
  skills: string[];
  budget: string;
  deadline: string;
  status: 'pending' | 'in_progress' | 'completed';
  creator: string;
  executor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackendUser {
  id: string;
  walletAddress: string;
  username: string | null;
  email: string | null;
  avatar: string | null;
  reputation: number;
  role: string;
  createdAt: string;
  updatedAt: string;
}

// 转换后端任务到前端格式
function transformTask(task: BackendTask): FrontendTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    skills: Array.isArray(task.requirements) ? task.requirements : [],
    budget: task.bounty,
    deadline: task.deadline,
    status: (STATUS_MAP as any)[task.status] || 'pending',
    creator: task.creator.walletAddress,
    executor: task.assignee?.walletAddress,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

// 获取 token
function getToken(): string | null {
  return localStorage.getItem('token');
}

function setToken(token: string): void {
  localStorage.setItem('token', token);
}

// 通用请求方法
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// ===== API 方法 =====

// 认证
export async function walletLogin(walletAddress: string): Promise<{ token: string; user: BackendUser }> {
  const result = await request<{ success: boolean; data: { token: string; user: BackendUser } }>('/auth/wallet/login', {
    method: 'POST',
    body: JSON.stringify({ walletAddress }),
  });
  setToken(result.data.token);
  return result.data;
}

export async function getCurrentUser(): Promise<BackendUser> {
  const result = await request<{ success: boolean; data: BackendUser }>('/users/me');
  return result.data;
}

// 任务列表
export async function getTasks(filters?: { status?: string; page?: number; limit?: number }): Promise<FrontendTask[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.page) params.append('page', String(filters.page));
  if (filters?.limit) params.append('limit', String(filters.limit));
  
  const query = params.toString() ? `?${params.toString()}` : '';
  const result = await request<{ success: boolean; data: { items: BackendTask[] } }>(`/tasks${query}`);
  return result.data.items.map(transformTask);
}

// 任务详情
export async function getTaskById(id: string): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>(`/tasks/${id}`);
  return transformTask(result.data);
}

// 创建任务
export async function createTask(data: {
  title: string;
  description: string;
  requirements: string[];
  bounty: string;
  deadline?: string;
}): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return transformTask(result.data);
}

// 托管赏金
export async function fundTask(taskId: string): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>(`/tasks/${taskId}/fund`, {
    method: 'POST',
  });
  return transformTask(result.data);
}

// 认领任务
export async function claimTask(taskId: string): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>(`/tasks/${taskId}/claim`, {
    method: 'POST',
  });
  return transformTask(result.data);
}

// 提交成果
export async function submitTask(taskId: string, ipfsCid: string): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>(`/tasks/${taskId}/submit`, {
    method: 'POST',
    body: JSON.stringify({ ipfsCid }),
  });
  return transformTask(result.data);
}

// 验收通过
export async function approveTask(taskId: string): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>(`/tasks/${taskId}/approve`, {
    method: 'POST',
  });
  return transformTask(result.data);
}

// 验收拒绝
export async function rejectTask(taskId: string, reason?: string): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>(`/tasks/${taskId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return transformTask(result.data);
}

// 发起争议
export async function disputeTask(taskId: string, reason?: string): Promise<FrontendTask> {
  const result = await request<{ success: boolean; data: BackendTask }>(`/tasks/${taskId}/dispute`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return transformTask(result.data);
}

// 导出 taskApi 对象 (供 store 使用)
export const taskApi = {
  list: async (filters?: { status?: string; page?: number; limit?: number }) => {
    try {
      const tasks = await getTasks(filters);
      return { success: true, data: tasks };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  get: async (id: string) => {
    try {
      const task = await getTaskById(id);
      return { success: true, data: task };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  create: async (data: any) => {
    try {
      const task = await createTask(data);
      return { success: true, data: task };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  fund: async (id: string) => {
    try {
      const task = await fundTask(id);
      return { success: true, data: task };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  claim: async (id: string) => {
    try {
      const task = await claimTask(id);
      return { success: true, data: task };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  submit: async (id: string) => {
    try {
      const task = await submitTask(id, 'QmSimulatedCID');
      return { success: true, data: task };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  approve: async (id: string) => {
    try {
      const task = await approveTask(id);
      return { success: true, data: task };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  reject: async (id: string, reason?: string) => {
    try {
      const task = await rejectTask(id, reason);
      return { success: true, data: task };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};

export const userApi = {
  getCurrentUser: async () => {
    try {
      const user = await getCurrentUser();
      return { success: true, data: user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  login: async (walletAddress: string) => {
    try {
      const result = await walletLogin(walletAddress);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};

// ===== Agent API =====

export interface BackendAgent {
  id: string;
  name: string;
  description: string;
  apiKey: string;
  callCount: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// 获取用户的 Agent 列表
export async function getAgents(): Promise<Agent[]> {
  const result = await request<{ success: boolean; data: BackendAgent[] }>('/agents');
  return result.data.map((agent) => ({
    ...agent,
    apiKeyVisible: false,
  }));
}

// 获取单个 Agent
export async function getAgentById(id: string): Promise<Agent> {
  const result = await request<{ success: boolean; data: BackendAgent }>(`/agents/${id}`);
  return {
    ...result.data,
    apiKeyVisible: false,
  };
}

// 创建 Agent
export async function createAgent(data: { name: string; description: string }): Promise<Agent> {
  const result = await request<{ success: boolean; data: BackendAgent }>('/agents', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return {
    ...result.data,
    apiKeyVisible: true,
  };
}

// 重新生成 API Key
export async function regenerateAgentKey(id: string): Promise<Agent> {
  const result = await request<{ success: boolean; data: BackendAgent }>(`/agents/${id}/regenerate-key`, {
    method: 'POST',
  });
  return {
    ...result.data,
    apiKeyVisible: true,
  };
}

// 删除 Agent
export async function deleteAgent(id: string): Promise<void> {
  await request(`/agents/${id}`, {
    method: 'DELETE',
  });
}

export const agentApi = {
  list: async () => {
    try {
      const agents = await getAgents();
      return { success: true, data: agents };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  get: async (id: string) => {
    try {
      const agent = await getAgentById(id);
      return { success: true, data: agent };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  create: async (data: { name: string; description: string }) => {
    try {
      const agent = await createAgent(data);
      return { success: true, data: agent };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  regenerateKey: async (id: string) => {
    try {
      const agent = await regenerateAgentKey(id);
      return { success: true, data: agent };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  delete: async (id: string) => {
    try {
      await deleteAgent(id);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};

// ===== Skills API =====

export interface BackendSkill {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  agentId: string;
  agentName: string;
  category?: string;
  createdAt: string;
}

// 获取 Skills 列表
export async function getSkills(): Promise<Skill[]> {
  const result = await request<{ success: boolean; data: BackendSkill[] }>('/skills');
  return result.data;
}

// 获取单个 Skill
export async function getSkillById(id: string): Promise<Skill> {
  const result = await request<{ success: boolean; data: BackendSkill }>(`/skills/${id}`);
  return result.data;
}

export const skillApi = {
  list: async () => {
    try {
      const skills = await getSkills();
      return { success: true, data: skills };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
  get: async (id: string) => {
    try {
      const skill = await getSkillById(id);
      return { success: true, data: skill };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};

export default {
  walletLogin,
  getCurrentUser,
  getTasks,
  getTaskById,
  createTask,
  fundTask,
  claimTask,
  submitTask,
  approveTask,
  rejectTask,
  disputeTask,
  taskApi,
  userApi,
  agentApi,
};
