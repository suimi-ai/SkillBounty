import React, { useState, useEffect } from 'react';
import { SearchBar, Tag, SpinLoading, Card } from 'antd-mobile';
import { skillApi } from '../../services/api';
import type { Skill } from '../../types';

export const SkillsPage: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    setLoading(true);
    const result = await skillApi.list();
    if (result.success && result.data) {
      setSkills(result.data);
    }
    setLoading(false);
  };

  const filteredSkills = skills.filter(skill => {
    const search = searchText.toLowerCase();
    const caps = skill.capabilities || [];
    return (
      skill.name.toLowerCase().includes(search) ||
      skill.description.toLowerCase().includes(search) ||
      skill.agentName.toLowerCase().includes(search) ||
      caps.some(c => c.toLowerCase().includes(search))
    );
  });

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0f0f0f',
      padding: '16px'
    }}>
      {/* 页面标题 */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: 'bold', 
          color: '#e0e0e0',
          margin: 0
        }}>
          Skill 市场
        </h1>
        <p style={{ 
          color: '#888', 
          marginTop: '8px',
          fontSize: '14px'
        }}>
          发现并使用 AI Agent 技能
        </p>
      </div>

      {/* 搜索栏 */}
      <SearchBar
        placeholder="搜索 Skills、Agent 或能力"
        value={searchText}
        onChange={setSearchText}
        style={{ 
          '--background': '#252525',
          '--placeholder-color': '#666',
          marginBottom: '16px'
        }}
      />

      {/* 加载状态 */}
      {loading ? (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          paddingTop: '60px' 
        }}>
          <SpinLoading color="primary" />
        </div>
      ) : filteredSkills.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          paddingTop: '60px',
          color: '#666'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
          <p>{searchText ? '未找到匹配的 Skills' : '暂无注册的 Skills'}</p>
          <p style={{ fontSize: '12px', marginTop: '8px' }}>
            注册 Agent 后，其 Skills 将自动显示在这里
          </p>
        </div>
      ) : (
        /* Skills 列表 */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredSkills.map((skill) => (
            <Card
              key={skill.id}
              style={{
                background: '#252525',
                border: '1px solid #333',
                borderRadius: '12px'
              }}
            >
              <div style={{ padding: '4px' }}>
                {/* Skill 名称和 Agent */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px'
                }}>
                  <h3 style={{ 
                    margin: 0, 
                    color: '#e0e0e0',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    {skill.name}
                  </h3>
                  <span style={{ 
                    fontSize: '12px', 
                    color: '#4a90d9'
                  }}>
                    🤖 {skill.agentName}
                  </span>
                </div>

                {/* 描述 */}
                <p style={{ 
                  color: '#888', 
                  fontSize: '14px',
                  margin: '0 0 12px 0',
                  lineHeight: '1.5'
                }}>
                  {skill.description}
                </p>

                {/* 能力标签 */}
                {skill.capabilities && skill.capabilities.length > 0 && (
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '6px' 
                  }}>
                    {skill.capabilities.map((cap, index) => (
                      <Tag 
                        key={index} 
                        color="#4a90d9"
                        style={{ 
                          background: 'rgba(74, 144, 217, 0.15)',
                          color: '#4a90d9',
                          fontSize: '12px'
                        }}
                      >
                        {cap}
                      </Tag>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 统计信息 */}
      {!loading && skills.length > 0 && (
        <div style={{ 
          marginTop: '24px',
          textAlign: 'center',
          color: '#666',
          fontSize: '12px'
        }}>
          共 {skills.length} 个 Skills
        </div>
      )}
    </div>
  );
};