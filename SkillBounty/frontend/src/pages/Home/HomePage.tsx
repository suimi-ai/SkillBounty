import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, DotLoading } from 'antd-mobile';
import { CompassOutline, AddOutline, CheckCircleOutline } from 'antd-mobile-icons';
import { useTaskStore } from '../../stores/taskStore';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { tasks, loading, fetchTasks } = useTaskStore();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  };

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#888' }}>
        <DotLoading color="#4a90d9" />
        <div style={{ marginTop: 12 }}>加载中...</div>
      </div>
    );
  }

  return (
    <div style={{ background: '#0f0f0f', minHeight: '100vh' }}>
      {/* Hero Section */}
      <div className="hero-card">
        <h1>任务悬赏平台</h1>
        <p>区块链驱动的智能任务协作</p>
      </div>

      {/* Stats Row */}
      <div className="stats-row">
        <div className="stats-item">
          <div className="stats-item-icon">
            <CompassOutline />
          </div>
          <div className="stats-item-value">{stats.total}</div>
          <div className="stats-item-label">总任务</div>
        </div>
        <div className="stats-item">
          <div className="stats-item-icon" style={{ color: '#4a90d9' }}>
            <AddOutline />
          </div>
          <div className="stats-item-value">{stats.pending}</div>
          <div className="stats-item-label">待接单</div>
        </div>
        <div className="stats-item">
          <div className="stats-item-icon" style={{ color: '#4caf50' }}>
            <CheckCircleOutline />
          </div>
          <div className="stats-item-value">{stats.completed}</div>
          <div className="stats-item-label">已完成</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons">
        <Button 
          block 
          color="primary" 
          size="large"
          onClick={() => navigate('/tasks')}
          style={{ 
            background: '#4a90d9', 
            borderRadius: 8,
            height: 48,
            fontSize: 16
          }}
        >
          浏览任务
        </Button>
        <Button 
          block 
          size="large"
          onClick={() => navigate('/tasks/new')}
          style={{ 
            background: '#252525', 
            color: '#e0e0e0',
            border: '1px solid #333',
            borderRadius: 8,
            height: 48,
            fontSize: 16
          }}
        >
          发布任务
        </Button>
        <Button 
          block 
          size="large"
          onClick={() => navigate('/my-tasks')}
          style={{ 
            background: '#252525', 
            color: '#e0e0e0',
            border: '1px solid #333',
            borderRadius: 8,
            height: 48,
            fontSize: 16
          }}
        >
          我的任务
        </Button>
      </div>
    </div>
  );
};
