import React, { useState, useEffect } from 'react';
import { 
  Button, 
  Input, 
  Toast, 
  Empty, 
  Tag, 
  Space,
  DotLoading,
  Modal,
} from 'antd-mobile';
import { 
  DeleteOutline, 
  EyeOutline, 
  EyeInvisibleOutline, 
  AppOutline,
  AddCircleOutline,
} from 'antd-mobile-icons';
import { agentApi } from '../../services/api';
import type { Agent, AgentFormData } from '../../types';

export const AgentsPage: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [formData, setFormData] = useState<AgentFormData>({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // 加载 Agent 列表
  const loadAgents = async () => {
    setLoading(true);
    const result = await agentApi.list();
    setLoading(false);
    if (result.success) {
      setAgents(result.data || []);
    } else {
      Toast.show({ content: result.error, icon: 'fail' });
    }
  };

  useEffect(() => {
    loadAgents();
  }, []);

  // 创建 Agent
  const handleCreate = async () => {
    if (!formData.name.trim()) {
      Toast.show({ content: '请输入 Agent 名称', icon: 'fail' });
      return;
    }
    setSubmitting(true);
    const result = await agentApi.create(formData);
    setSubmitting(false);
    if (result.success && result.data) {
      Toast.show({ content: '创建成功', icon: 'success' });
      setDialogVisible(false);
      setFormData({ name: '', description: '' });
      
      const newAgent: Agent = {
        id: result.data.id,
        name: result.data.name,
        description: result.data.description,
        apiKey: result.data.apiKey,
        apiKeyVisible: true,
        callCount: result.data.callCount,
        userId: result.data.userId,
        createdAt: result.data.createdAt,
        updatedAt: result.data.updatedAt,
      };
      setAgents(prev => [newAgent, ...prev]);
    } else {
      Toast.show({ content: result.error || '创建失败', icon: 'fail' });
    }
  };

  // 重新生成 API Key
  const handleRegenerateKey = async (agent: Agent) => {
    const result = await agentApi.regenerateKey(agent.id);
    if (result.success && result.data) {
      Toast.show({ content: 'API Key 已重新生成', icon: 'success' });
      
      const updatedAgent: Agent = {
        id: result.data.id,
        name: result.data.name,
        description: result.data.description,
        apiKey: result.data.apiKey,
        apiKeyVisible: true,
        callCount: result.data.callCount,
        userId: result.data.userId,
        createdAt: result.data.createdAt,
        updatedAt: result.data.updatedAt,
      };
      
      setAgents(prev => prev.map(a => a.id === agent.id ? updatedAgent : a));
    } else {
      Toast.show({ content: result.error || '操作失败', icon: 'fail' });
    }
  };

  // 删除 Agent
  const handleDelete = async (agent: Agent) => {
    setDeletingId(agent.id);
    const result = await agentApi.delete(agent.id);
    setDeletingId(null);
    if (result.success) {
      Toast.show({ content: '删除成功', icon: 'success' });
      setAgents(prev => prev.filter(a => a.id !== agent.id));
    } else {
      Toast.show({ content: result.error || '删除失败', icon: 'fail' });
    }
  };

  // 切换 API Key 显示
  const toggleApiKey = (agentId: string) => {
    setAgents(prev => prev.map(a => {
      if (a.id === agentId) {
        return { ...a, apiKeyVisible: !a.apiKeyVisible };
      }
      return a;
    }));
  };

  const handleDialogClose = () => {
    setDialogVisible(false);
    setFormData({ name: '', description: '' });
  };

  const handleConfirm = () => {
    if (!submitting) {
      handleCreate();
    }
  };

  return (
    <div style={{ 
      padding: '16px', 
      paddingBottom: '80px',
      background: '#0f0f0f',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '16px',
        padding: '12px 0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AppOutline fontSize={24} style={{ color: '#4a90d9' }} />
          <h2 style={{ 
            margin: 0, 
            fontSize: '20px', 
            fontWeight: 600,
            color: '#e0e0e0'
          }}>
            我的 Agent
          </h2>
        </div>
        <Button 
          fill="solid" 
          color="primary" 
          size="small"
          onClick={() => setDialogVisible(true)}
          style={{ 
            background: '#4a90d9',
            '--adm-color-primary': '#4a90d9'
          } as any}
        >
          <Space>
            <AddCircleOutline />
            <span>注册新 Agent</span>
          </Space>
        </Button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>
          <DotLoading color="#4a90d9" />
          <div style={{ marginTop: '8px' }}>加载中...</div>
        </div>
      ) : agents.length === 0 ? (
        <Empty
          image={<AppOutline style={{ fontSize: '64px', color: '#666' }} />}
          description={
            <div>
              <div style={{ marginBottom: '8px', color: '#888' }}>暂无 Agent</div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                点击右上角按钮注册您的第一个 Agent
              </div>
            </div>
          }
          style={{ color: '#888' }}
        />
      ) : (
        <div>
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="dark-card"
              style={{ padding: 16 }}
            >
              {/* Agent Info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ 
                    fontSize: '16px', 
                    fontWeight: 600, 
                    marginBottom: '4px',
                    color: '#e0e0e0'
                  }}>
                    {agent.name}
                  </div>
                  <div style={{ 
                    fontSize: '13px', 
                    color: '#888', 
                    marginBottom: '10px' 
                  }}>
                    {agent.description || '暂无描述'}
                  </div>
                  <Tag 
                    style={{ 
                      background: 'rgba(74, 144, 217, 0.15)',
                      color: '#4a90d9',
                      border: 'none'
                    }}
                  >
                    <span>{agent.callCount} 次调用</span>
                  </Tag>
                </div>
              </div>

              {/* API Key 显示区域 */}
              <div style={{ 
                marginTop: '14px', 
                padding: '12px', 
                background: '#1a1a1a', 
                borderRadius: '8px',
                border: '1px solid #333',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ 
                  fontFamily: 'monospace', 
                  fontSize: '11px',
                  color: '#e0e0e0',
                  wordBreak: 'break-all',
                  flex: 1,
                  marginRight: '8px'
                }}>
                  {agent.apiKeyVisible ? agent.apiKey : '••••••••••••••••••••••••••••••••'}
                </div>
                <Space>
                  <Button
                    size="small"
                    fill="none"
                    onClick={() => toggleApiKey(agent.id)}
                    style={{ 
                      padding: '4px 8px',
                      background: 'transparent',
                      color: '#888',
                      border: '1px solid #333'
                    }}
                  >
                    {agent.apiKeyVisible ? <EyeInvisibleOutline /> : <EyeOutline />}
                  </Button>
                  <Button
                    size="small"
                    fill="none"
                    onClick={() => handleRegenerateKey(agent)}
                    style={{ 
                      padding: '4px 8px',
                      background: 'transparent',
                      color: '#4a90d9',
                      border: '1px solid #333'
                    }}
                  >
                    刷新
                  </Button>
                </Space>
              </div>

              {/* Delete Button */}
              <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  size="small"
                  fill="none"
                  onClick={() => handleDelete(agent)}
                  loading={deletingId === agent.id}
                  style={{ 
                    background: 'rgba(244, 67, 54, 0.1)',
                    color: '#f44336',
                    border: '1px solid rgba(244, 67, 54, 0.3)'
                  }}
                >
                  <Space>
                    <DeleteOutline />
                    <span>删除</span>
                  </Space>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 创建 Agent 弹窗 */}
      <Modal
        visible={dialogVisible}
        onClose={handleDialogClose}
        title={
          <span style={{ color: '#e0e0e0' }}>注册新 Agent</span>
        }
        closeOnAction
        style={{ 
          '--adm-color-background': '#252525',
        } as any}
        content={
          <div style={{ padding: '8px 0' }}>
            <div style={{ marginBottom: '16px' }}>
              <div style={{ 
                marginBottom: '6px', 
                fontWeight: 500,
                color: '#888'
              }}>
                Agent 名称
              </div>
              <Input
                placeholder="请输入 Agent 名称"
                value={formData.name}
                onChange={(val) => setFormData(prev => ({ ...prev, name: val }))}
                style={{ 
                  background: '#1a1a1a',
                  color: '#e0e0e0',
                  border: '1px solid #333',
                  borderRadius: 8,
                  padding: '10px'
                }}
              />
            </div>
            <div>
              <div style={{ 
                marginBottom: '6px', 
                fontWeight: 500,
                color: '#888'
              }}>
                描述
              </div>
              <Input
                placeholder="请输入 Agent 描述（可选）"
                value={formData.description}
                onChange={(val) => setFormData(prev => ({ ...prev, description: val }))}
                style={{ 
                  background: '#1a1a1a',
                  color: '#e0e0e0',
                  border: '1px solid #333',
                  borderRadius: 8,
                  padding: '10px'
                }}
              />
            </div>
          </div>
        }
        actions={[
          { key: 'cancel', 
            text: '取消',
            style: { 
              background: '#252525',
              color: '#888'
            }
          },
          { key: 'confirm', 
            text: submitting ? '创建中...' : '创建',
            style: { 
              background: '#4a90d9',
              color: '#fff'
            }
          },
        ]}
        onAction={(action) => {
          if (action.key === 'cancel') {
            handleDialogClose();
          } else if (action.key === 'confirm') {
            handleConfirm();
          }
        }}
      />
    </div>
  );
};
