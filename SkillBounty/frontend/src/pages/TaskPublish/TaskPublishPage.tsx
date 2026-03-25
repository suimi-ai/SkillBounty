import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Toast } from 'antd-mobile';
import { useTaskStore } from '../../stores/taskStore';
import type { Task } from '../../types';

const skillOptions = ['Solidity', 'React', 'TypeScript', 'Rust', 'Go', 'DeFi', 'NFT', 'DAO', 'AI', 'Security', 'Frontend', 'Backend'];

export const TaskPublishPage: React.FC = () => {
  const navigate = useNavigate();
  const { addTask, currentUser } = useTaskStore();
  const [form] = Form.useForm();
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [budget, setBudget] = useState('');

  const handleSubmit = (values: { title: string; description: string; deadline: string }) => {
    if (!currentUser) {
      Toast.show({ content: '请先连接钱包', position: 'bottom' });
      return;
    }
    if (!budget || parseFloat(budget) <= 0) {
      Toast.show({ content: '请输入有效预算', position: 'bottom' });
      return;
    }
    if (selectedSkills.length === 0) {
      Toast.show({ content: '请选择至少一个技能标签', position: 'bottom' });
      return;
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title: values.title,
      description: values.description,
      skills: selectedSkills,
      budget,
      deadline: values.deadline,
      status: 'pending',
      creator: currentUser.address,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };

    addTask(newTask);
    Toast.show({ content: '发布成功', position: 'bottom' });
    navigate('/tasks');
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) => 
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  return (
    <div style={{ 
      padding: 16, 
      background: '#0f0f0f', 
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{ 
        padding: 20, 
        background: '#1a1a1a',
        borderBottom: '1px solid #333',
        margin: -16,
        marginBottom: 16
      }}>
        <h1 style={{ 
          margin: 0, 
          fontSize: 20, 
          fontWeight: 600, 
          color: '#e0e0e0' 
        }}>
          发布任务
        </h1>
      </div>

      {/* Form Card */}
      <div className="dark-card" style={{ padding: 20 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          style={{
            '--adm-color-text': '#e0e0e0',
            '--adm-color-background': '#252525',
          } as any}
        >
          <Form.Item 
            name="title" 
            label={<span style={{ color: '#888' }}>任务标题</span>} 
            rules={[{ required: true, message: '请输入任务标题' }]}
          >
            <Input 
              placeholder="请输入任务标题" 
              style={{ 
                background: '#1a1a1a',
                color: '#e0e0e0',
                border: '1px solid #333',
                borderRadius: 8,
                padding: '12px'
              }}
            />
          </Form.Item>

          <Form.Item 
            name="description" 
            label={<span style={{ color: '#888' }}>任务描述</span>} 
            rules={[{ required: true, message: '请输入任务描述' }]}
          >
            <Input 
              placeholder="请详细描述任务要求..." 
              style={{ 
                background: '#1a1a1a',
                color: '#e0e0e0',
                border: '1px solid #333',
                borderRadius: 8,
                padding: '12px',
                minHeight: '100px'
              } as any}
            />
          </Form.Item>

          <Form.Item label={<span style={{ color: '#888' }}>技能标签</span>}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {skillOptions.map((skill) => (
                <span
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 6,
                    fontSize: 13,
                    cursor: 'pointer',
                    background: selectedSkills.includes(skill) ? '#4a90d9' : '#252525',
                    color: selectedSkills.includes(skill) ? '#fff' : '#888',
                    border: `1px solid ${selectedSkills.includes(skill) ? '#4a90d9' : '#333'}`,
                    transition: 'all 0.2s ease'
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </Form.Item>

          <Form.Item label={<span style={{ color: '#888' }}>预算 (USDT)</span>}>
            <Input 
              type="number" 
              placeholder="请输入预算金额" 
              value={budget} 
              onChange={setBudget}
              style={{ 
                background: '#1a1a1a',
                color: '#e0e0e0',
                border: '1px solid #333',
                borderRadius: 8,
                padding: '12px'
              }}
            />
          </Form.Item>

          <Form.Item 
            name="deadline" 
            label={<span style={{ color: '#888' }}>截止日期</span>} 
            rules={[{ required: true, message: '请选择截止日期' }]}
          >
            <Input 
              placeholder="格式: 2026-04-30" 
              style={{ 
                background: '#1a1a1a',
                color: '#e0e0e0',
                border: '1px solid #333',
                borderRadius: 8,
                padding: '12px'
              }}
            />
          </Form.Item>

          <div style={{ marginTop: 24 }}>
            <Button 
              block 
              type="submit" 
              color="primary" 
              size="large"
              style={{ 
                background: '#4a90d9',
                height: 48,
                fontSize: 16
              }}
            >
              发布任务
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
};
