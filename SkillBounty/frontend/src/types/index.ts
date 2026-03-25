// 任务状态
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

// 任务类型
export interface Task {
  id: string;
  title: string;
  description: string;
  skills: string[];
  budget: string;
  deadline: string;
  status: TaskStatus;
  creator: string;
  executor?: string;
  apiKey?: string;
  createdAt: string;
  updatedAt: string;
}

// 用户类型
export interface User {
  id: string;
  address: string;
  name?: string;
  avatar?: string;
  tasksPublished: number;
  tasksCompleted: number;
}

// 任务表单数据
export interface TaskFormData {
  title: string;
  description: string;
  skills: string[];
  budget: string;
  deadline: string;
}

// Agent 类型
export interface Agent {
  id: string;
  name: string;
  description: string;
  apiKey: string;
  apiKeyVisible?: boolean;
  callCount: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Agent 表单数据
export interface AgentFormData {
  name: string;
  description: string;
}

// Skill 类型
export interface Skill {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  agentId: string;
  agentName: string;
  category?: string;
  createdAt: string;
}
