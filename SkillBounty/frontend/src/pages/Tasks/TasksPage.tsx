import React, { useEffect, useState } from 'react';
import { SearchBar, Tabs, Empty, DotLoading, Button } from 'antd-mobile';
import { useTaskStore } from '../../stores/taskStore';
import { TaskCard } from '../../components/TaskCard/TaskCard';
import type { TaskStatus } from '../../types';

export const TasksPage: React.FC = () => {
  const { tasks, loading, error, fetchTasks } = useTaskStore();
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized) {
      setInitialized(true);
      fetchTasks();
    }
  }, [initialized, fetchTasks]);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchText.toLowerCase()) ||
      task.description.toLowerCase().includes(searchText.toLowerCase());

    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'pending') return matchesSearch && task.status === 'pending';
    if (activeTab === 'in_progress') return matchesSearch && task.status === 'in_progress';
    if (activeTab === 'completed') return matchesSearch && task.status === 'completed';

    return matchesSearch;
  });

  const tabs = [
    { key: 'all', title: '全部' },
    { key: 'pending', title: '待接单' },
    { key: 'in_progress', title: '进行中' },
    { key: 'completed', title: '已完成' },
  ];

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      background: '#0f0f0f'
    }}>
      {/* Search Bar */}
      <div className="search-container">
        <SearchBar 
          placeholder="搜索任务..." 
          value={searchText} 
          onChange={setSearchText}
          style={{ 
            '--background': '#252525',
            '--border-radius': '8px',
            '--color': '#e0e0e0',
            '--placeholder-color': '#666'
          } as any}
        />
      </div>
      
      {/* Tabs */}
      <Tabs 
        activeKey={activeTab} 
        onChange={(key) => setActiveTab(key as TaskStatus | 'all')}
        style={{ 
          background: '#1a1a1a',
          '--active-color': '#4a90d9',
          '--color': '#888'
        } as any}
      >
        {tabs.map((tab) => (
          <Tabs.Tab key={tab.key} title={tab.title} />
        ))}
      </Tabs>
      
      {/* Content */}
      {loading && (
        <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>
          <DotLoading color="#4a90d9" />
          <div style={{ marginTop: 12 }}>加载中...</div>
        </div>
      )}
      
      {error && !loading && (
        <div style={{ textAlign: 'center', padding: 20 }}>
          <Empty description={error} style={{ color: '#888' }} />
          <Button 
            onClick={() => fetchTasks()} 
            style={{ 
              marginTop: 12, 
              background: '#252525',
              color: '#e0e0e0',
              border: '1px solid #333'
            }}
          >
            重试
          </Button>
        </div>
      )}
      
      {!loading && !error && (
        <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => <TaskCard key={task.id} task={task} />)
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
