import { create } from 'zustand';
import type { Task, User, TaskFormData } from '../types';
import * as taskApi from '../services/api';

interface TaskStore {
  tasks: Task[];
  currentTask: Task | null;
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchTasks: () => Promise<void>;
  fetchTask: (id: string) => Promise<void>;
  createTask: (data: TaskFormData) => Promise<boolean>;
  fundTask: (id: string) => Promise<boolean>;
  claimTask: (id: string) => Promise<boolean>;
  submitTask: (id: string) => Promise<boolean>;
  approveTask: (id: string) => Promise<boolean>;
  rejectTask: (id: string) => Promise<boolean>;
  
  setCurrentTask: (task: Task | null) => void;
  setCurrentUser: (user: User | null) => void;
  setToken: (token: string) => void;
  logout: () => void;
  
  // Legacy - for compatibility
  addTask: (task: Task) => void;
  
  // Mock data for demo
  loadMockData: () => void;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  currentTask: null,
  currentUser: null,
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.list();
    if (result.data) {
      set({ tasks: result.data, loading: false });
    } else {
      set({ error: result.error || 'Failed to fetch tasks', loading: false });
      // Fallback to mock data
      get().loadMockData();
    }
  },

  fetchTask: async (id: string) => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.get(id);
    if (result.data) {
      set({ currentTask: result.data, loading: false });
    } else {
      set({ error: result.error || 'Failed to fetch task', loading: false });
    }
  },

  createTask: async (data: TaskFormData) => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.create(data);
    if (result.data) {
      set((state) => ({ tasks: [result.data!, ...state.tasks], loading: false }));
      return true;
    }
    set({ error: result.error || 'Failed to create task', loading: false });
    return false;
  },

  fundTask: async (id: string) => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.fund(id);
    if (result.data) {
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? result.data! : t)),
        currentTask: result.data,
        loading: false,
      }));
      return true;
    }
    set({ error: result.error || 'Failed to fund task', loading: false });
    return false;
  },

  claimTask: async (id: string) => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.claim(id);
    if (result.data) {
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? result.data! : t)),
        currentTask: result.data,
        loading: false,
      }));
      return true;
    }
    set({ error: result.error || 'Failed to claim task', loading: false });
    return false;
  },

  submitTask: async (id: string) => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.submit(id);
    if (result.data) {
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? result.data! : t)),
        currentTask: result.data,
        loading: false,
      }));
      return true;
    }
    set({ error: result.error || 'Failed to submit task', loading: false });
    return false;
  },

  approveTask: async (id: string) => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.approve(id);
    if (result.data) {
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? result.data! : t)),
        currentTask: result.data,
        loading: false,
      }));
      return true;
    }
    set({ error: result.error || 'Failed to approve task', loading: false });
    return false;
  },

  rejectTask: async (id: string) => {
    set({ loading: true, error: null });
    const result = await taskApi.taskApi.reject(id);
    if (result.data) {
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? result.data! : t)),
        currentTask: result.data,
        loading: false,
      }));
      return true;
    }
    set({ error: result.error || 'Failed to reject task', loading: false });
    return false;
  },

  setCurrentTask: (task) => set({ currentTask: task }),
  
  setCurrentUser: (user) => set({ currentUser: user }),
  
  setToken: (token) => {
    localStorage.setItem('token', token);
  },
  
  logout: () => {
    localStorage.removeItem('token');
    set({ currentUser: null });
  },

  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),

  loadMockData: () => {
    const mockTasks: Task[] = [
      {
        id: '1',
        title: '开发一个 DeFi 收益聚合器',
        description: '需要开发一个 DeFi 收益聚合器，支持多链 Yield Farming。',
        skills: ['Solidity', 'DeFi', 'React'],
        budget: '5000',
        deadline: '2026-04-30',
        status: 'pending',
        creator: '0x742d35Cc6634C0532925a3b844Bc9e7595f',
        apiKey: 'sk_abc123def456ghi789jkl012mno345',
        createdAt: '2026-03-20',
        updatedAt: '2026-03-20',
      },
      {
        id: '2',
        title: '智能合约安全审计',
        description: '寻求有经验的审计团队对 ERC-20 代币合约进行安全审计。',
        skills: ['Security', 'Solidity'],
        budget: '2000',
        deadline: '2026-04-15',
        status: 'in_progress',
        creator: '0xabcd...efgh',
        executor: '0x9999...8888',
        createdAt: '2026-03-18',
        updatedAt: '2026-03-19',
      },
      {
        id: '3',
        title: 'NFT 交易市场 UI 开发',
        description: '设计并开发 NFT 交易市场的用户界面。',
        skills: ['React', 'NFT', 'UI/UX'],
        budget: '3000',
        deadline: '2026-04-20',
        status: 'completed',
        creator: '0x1111...2222',
        executor: '0x3333...4444',
        createdAt: '2026-03-10',
        updatedAt: '2026-03-22',
      },
    ];

    const mockUser: User = {
      id: 'user-1',
      address: '0x742d35Cc6634C0532925a3b844Bc9e7595f',
      name: 'CryptoDev',
      tasksPublished: 5,
      tasksCompleted: 3,
    };

    set({ tasks: mockTasks, currentUser: mockUser });
  },
}));
