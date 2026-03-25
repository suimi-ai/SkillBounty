import React, { useEffect, useState } from 'react';
import { Tabs, Empty, DotLoading } from 'antd-mobile';
import { useTaskStore } from '../../stores/taskStore';
import { TaskCard } from '../../components/TaskCard/TaskCard';
import { useWallet } from '../../hooks/useWallet';

export const MyTasksPage: React.FC = () => {
  const { tasks, currentUser, loading, fetchTasks } = useTaskStore();
  const { address } = useWallet();
  const [activeTab, setActiveTab] = useState('published');
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      setInitialized(true);
      fetchTasks();
    }
  }, [initialized, fetchTasks]);

  // Use wallet address if connected, otherwise use store user
  const userAddress = address || currentUser?.address;
  
  const myPublishedTasks = tasks.filter((task) => task.creator === userAddress);
  const myAcceptedTasks = tasks.filter((task) => task.executor === userAddress);

  const displayedTasks = activeTab === 'published' ? myPublishedTasks : myAcceptedTasks;

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      background: '#0f0f0f'
    }}>
      {/* Header */}
      <div style={{ 
        padding: 20, 
        background: '#1a1a1a',
        borderBottom: '1px solid #333'
      }}>
        <h1 style={{ 
          margin: 0, 
          fontSize: 20, 
          fontWeight: 600, 
          color: '#e0e0e0' 
        }}>
          我的任务
        </h1>
      </div>
      
      {/* Tabs */}
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        style={{ 
          background: '#1a1a1a',
          '--active-color': '#4a90d9',
          '--color': '#888'
        } as any}
      >
        <Tabs.Tab key="published" title={`我发布的 (${myPublishedTasks.length})`} />
        <Tabs.Tab key="accepted" title={`我接取的 (${myAcceptedTasks.length})`} />
      </Tabs>
      
      {/* Content */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <DotLoading color="#4a90d9" />
          <div style={{ marginTop: 12 }}>加载中...</div>
        </div>
      ) : !userAddress ? (
        <Empty 
          description="请先连接钱包" 
          style={{ color: '#888', paddingTop: 60 }}
        />
      ) : (
        <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
          {displayedTasks.length > 0 ? (
            displayedTasks.map((task) => <TaskCard key={task.id} task={task} />)
          ) : (
            <Empty 
              description="暂无任务" 
              style={{ color: '#888', paddingTop: 60 }}
            />
          )}
        </div>
      )}
    </div>
  );
};
