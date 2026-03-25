import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Space, DotLoading, Toast, Divider } from 'antd-mobile';
import { useTaskStore } from '../../stores/taskStore';
import type { TaskStatus } from '../../types';

const statusMap: Record<TaskStatus, { text: string; className: string }> = {
  pending: { text: '待接单', className: 'status-tag-pending' },
  in_progress: { text: '进行中', className: 'status-tag-in-progress' },
  completed: { text: '已完成', className: 'status-tag-completed' },
  cancelled: { text: '已取消', className: 'status-tag-cancelled' },
};

export const TaskDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    tasks, 
    currentUser, 
    loading, 
    error,
    fundTask,
    claimTask,
    submitTask,
    approveTask,
    rejectTask,
    fetchTask,
  } = useTaskStore();
  
  const [task, setTask] = useState<typeof tasks[0] | null>(null);
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    // Fetch task details directly from API
    if (id) {
      const found = tasks.find((t) => t.id === id);
      if (found) {
        setTask(found);
      } else {
        fetchTask(id).then(() => {
          const updated = useTaskStore.getState().currentTask;
          if (updated) setTask(updated);
        });
      }
    }
  }, [id, tasks, fetchTask]);

  useEffect(() => {
    const found = tasks.find((t) => t.id === id);
    if (found) {
      setTask(found);
    }
  }, [tasks, id]);

  if (!task) {
    return (
      <div style={{ padding: 16, background: '#0f0f0f', minHeight: '100vh' }}>
        <Button 
          onClick={() => navigate('/tasks')}
          style={{ 
            background: '#252525',
            color: '#e0e0e0',
            border: '1px solid #333'
          }}
        >
          返回任务列表
        </Button>
        <p style={{ color: '#888' }}>任务不存在</p>
      </div>
    );
  }

  const handleFund = async () => {
    if (!currentUser) {
      Toast.show({ content: '请先连接钱包', position: 'bottom' });
      return;
    }
    const success = await fundTask(task.id);
    if (success) {
      Toast.show({ content: '赞助成功', position: 'bottom' });
      const updated = tasks.find((t) => t.id === task.id);
      if (updated) setTask(updated);
    } else {
      Toast.show({ content: '赞助失败', position: 'bottom' });
    }
  };

  const handleClaim = async () => {
    if (!currentUser) {
      Toast.show({ content: '请先连接钱包', position: 'bottom' });
      return;
    }
    const success = await claimTask(task.id);
    if (success) {
      Toast.show({ content: '接单成功', position: 'bottom' });
      const updated = tasks.find((t) => t.id === task.id);
      if (updated) setTask(updated);
    } else {
      Toast.show({ content: '接单失败', position: 'bottom' });
    }
  };

  const handleSubmit = async () => {
    const success = await submitTask(task.id);
    if (success) {
      Toast.show({ content: '提交成功，等待验收', position: 'bottom' });
      const updated = tasks.find((t) => t.id === task.id);
      if (updated) setTask(updated);
    } else {
      Toast.show({ content: '提交失败', position: 'bottom' });
    }
  };

  const handleApprove = async () => {
    const success = await approveTask(task.id);
    if (success) {
      Toast.show({ content: '验收通过！', position: 'bottom' });
      const updated = tasks.find((t) => t.id === task.id);
      if (updated) setTask(updated);
    } else {
      Toast.show({ content: '验收失败', position: 'bottom' });
    }
  };

  const handleReject = async () => {
    const success = await rejectTask(task.id);
    if (success) {
      Toast.show({ content: '已拒绝验收', position: 'bottom' });
      const updated = tasks.find((t) => t.id === task.id);
      if (updated) setTask(updated);
    } else {
      Toast.show({ content: '操作失败', position: 'bottom' });
    }
  };

  const handleCopyApiKey = async () => {
    if (!task?.apiKey) return;
    setCopying(true);
    try {
      await navigator.clipboard.writeText(task.apiKey);
      Toast.show({ content: '已复制到剪贴板', position: 'bottom' });
    } catch {
      Toast.show({ content: '复制失败', position: 'bottom' });
    }
    setCopying(false);
  };

  const handleGenerateApiKey = () => {
    // 生成新 Key (模拟)
    const newKey = `sk_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    const updated = tasks.find((t) => t.id === task.id);
    if (updated) {
      const newTask = { ...updated, apiKey: newKey };
      setTask(newTask);
      Toast.show({ content: 'API Key 已生成', position: 'bottom' });
    }
  };

  const toggleApiKeyVisible = () => {
    setApiKeyVisible(!apiKeyVisible);
  };

  const status = statusMap[task.status];
  const isCreator = currentUser?.address === task.creator;
  const isExecutor = currentUser?.address === task.executor;

  return (
    <div style={{ 
      padding: 16, 
      background: '#0f0f0f', 
      minHeight: '100vh',
      color: '#e0e0e0'
    }}>
      {loading && (
        <div style={{ textAlign: 'center', padding: 20, color: '#888' }}>
          <DotLoading color="#4a90d9" />
          <div style={{ marginTop: 12 }}>加载中...</div>
        </div>
      )}
      
      {error && (
        <div style={{ color: '#f44336', textAlign: 'center', padding: 8 }}>
          {error}
        </div>
      )}

      {/* Main Card */}
      <div className="dark-card" style={{ padding: 20 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: 20, 
            fontWeight: 600, 
            color: '#e0e0e0',
            flex: 1,
            marginRight: 12,
            lineHeight: 1.4
          }}>
            {task.title}
          </h2>
          <span className={`status-tag ${status.className}`}>
            {status.text}
          </span>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 20 }}>
          <h4 style={{ color: '#888', marginBottom: 8, fontSize: 14 }}>任务描述</h4>
          <p style={{ 
            lineHeight: 1.7, 
            color: '#e0e0e0',
            margin: 0,
            whiteSpace: 'pre-wrap'
          }}>
            {task.description}
          </p>
        </div>

        <Divider style={{ borderColor: '#333', margin: '16px 0' }} />

        {/* Meta Info */}
        <Space direction="vertical" style={{ width: '100%', marginBottom: 20 }} block>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
            <span style={{ color: '#888' }}>预算</span>
            <span style={{ color: '#4caf50', fontWeight: 600, fontSize: 16 }}>{task.budget} USDT</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
            <span style={{ color: '#888' }}>截止日期</span>
            <span style={{ color: '#e0e0e0' }}>{task.deadline}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
            <span style={{ color: '#888' }}>发布人</span>
            <span style={{ color: '#e0e0e0', fontSize: 12, fontFamily: 'monospace' }}>
              {task.creator?.slice(0, 6)}...{task.creator?.slice(-4)}
            </span>
          </div>
          {task.executor && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ color: '#888' }}>执行人</span>
              <span style={{ color: '#e0e0e0', fontSize: 12, fontFamily: 'monospace' }}>
                {task.executor?.slice(0, 6)}...{task.executor?.slice(-4)}
              </span>
            </div>
          )}
        </Space>

        <Divider style={{ borderColor: '#333', margin: '16px 0' }} />

        {/* Skills */}
        <div style={{ marginBottom: 20 }}>
          <h4 style={{ color: '#888', marginBottom: 12, fontSize: 14 }}>技能要求</h4>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {task.skills.map((skill) => (
              <span key={skill} className="skill-tag">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* API Key Section - Only show for creator */}
        {isCreator && (
          <>
            <Divider style={{ borderColor: '#333', margin: '16px 0' }} />
            <div style={{ marginBottom: 20 }}>
              <h4 style={{ color: '#888', marginBottom: 12, fontSize: 14 }}>API Key</h4>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 8,
                background: '#1a1a1a',
                padding: '12px',
                borderRadius: 8,
                border: '1px solid #333'
              }}>
                <code style={{ 
                  flex: 1, 
                  fontSize: 12, 
                  wordBreak: 'break-all',
                  color: '#e0e0e0',
                  fontFamily: 'monospace'
                }}>
                  {apiKeyVisible 
                    ? (task.apiKey || '点击生成新 Key') 
                    : (task.apiKey ? '••••••••••••••••••••••••' : '暂无 API Key')}
                </code>
                {task.apiKey && (
                  <Space>
                    <Button
                      size="small"
                      onClick={toggleApiKeyVisible}
                      style={{ 
                        background: '#252525',
                        color: '#e0e0e0',
                        border: '1px solid #333',
                        fontSize: 12
                      }}
                    >
                      {apiKeyVisible ? '隐藏' : '显示'}
                    </Button>
                    <Button
                      size="small"
                      onClick={handleCopyApiKey}
                      loading={copying}
                      style={{ 
                        background: '#252525',
                        color: '#e0e0e0',
                        border: '1px solid #333',
                        fontSize: 12
                      }}
                    >
                      复制
                    </Button>
                  </Space>
                )}
              </div>
              <Button
                block
                size="small"
                onClick={handleGenerateApiKey}
                style={{ 
                  marginTop: 12,
                  background: '#252525',
                  color: '#4a90d9',
                  border: '1px solid #333'
                }}
              >
                生成新 Key
              </Button>
            </div>
          </>
        )}
        
        <Divider style={{ borderColor: '#333', margin: '16px 0' }} />
        
        {/* Action Buttons */}
        <Space direction="vertical" block style={{ gap: 12 }}>
          {/* 待接单状态 */}
          {task.status === 'pending' && (
            <>
              {!isCreator && (
                <Button 
                  block 
                  type="submit" 
                  color="primary" 
                  onClick={handleClaim}
                  style={{ 
                    background: '#4a90d9',
                    height: 48,
                    fontSize: 16
                  }}
                >
                  接 单
                </Button>
              )}
              <Button 
                block 
                onClick={handleFund}
                style={{ 
                  background: '#252525',
                  color: '#e0e0e0',
                  border: '1px solid #333',
                  height: 48,
                  fontSize: 16
                }}
              >
                赞助任务
              </Button>
            </>
          )}
          
          {/* 进行中状态 - 执行人提交 */}
          {task.status === 'in_progress' && isExecutor && (
            <Button 
              block 
              color="success" 
              onClick={handleSubmit}
              style={{ 
                background: '#4caf50',
                height: 48,
                fontSize: 16
              }}
            >
              提交成果
            </Button>
          )}
          
          {/* 进行中/提交待验收状态 - 创建人验收 */}
          {(task.status === 'in_progress' || task.status === 'completed') && isCreator && task.executor && (
            <Space style={{ width: '100%' }}>
              <Button 
                block 
                color="success" 
                onClick={handleApprove} 
                style={{ 
                  flex: 1,
                  background: '#4caf50',
                  height: 48,
                  fontSize: 16
                }}
              >
                验收通过
              </Button>
              <Button 
                block 
                color="danger" 
                onClick={handleReject} 
                style={{ 
                  flex: 1,
                  background: '#f44336',
                  height: 48,
                  fontSize: 16
                }}
              >
                拒绝
              </Button>
            </Space>
          )}
        </Space>
      </div>
      
      {/* Back Button */}
      <div style={{ marginTop: 16 }}>
        <Button 
          block 
          onClick={() => navigate('/tasks')}
          style={{ 
            background: '#252525',
            color: '#e0e0e0',
            border: '1px solid #333',
            height: 48
          }}
        >
          返回任务列表
        </Button>
      </div>
    </div>
  );
};
