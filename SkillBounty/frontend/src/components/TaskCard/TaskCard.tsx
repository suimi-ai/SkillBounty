import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ClockCircleOutline } from 'antd-mobile-icons';
import type { Task, TaskStatus } from '../../types';

interface TaskCardProps {
  task: Task;
}

const statusMap: Record<TaskStatus, { text: string; className: string }> = {
  pending: { text: '待接单', className: 'status-tag-pending' },
  in_progress: { text: '进行中', className: 'status-tag-in-progress' },
  completed: { text: '已完成', className: 'status-tag-completed' },
  cancelled: { text: '已取消', className: 'status-tag-cancelled' },
};

export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const navigate = useNavigate();
  const status = statusMap[task.status];

  return (
    <div 
      className="dark-card" 
      onClick={() => navigate(`/tasks/${task.id}`)}
      style={{ cursor: 'pointer' }}
    >
      {/* Header: Title + Status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <h3 style={{ 
          margin: 0, 
          fontSize: 16, 
          fontWeight: 600, 
          color: '#e0e0e0',
          flex: 1,
          marginRight: 12,
          lineHeight: 1.4
        }}>
          {task.title}
        </h3>
        <span className={`status-tag ${status.className}`}>
          {status.text}
        </span>
      </div>

      {/* Description */}
      <p style={{ 
        color: '#888', 
        fontSize: 14, 
        margin: '0 0 12px',
        lineHeight: 1.5,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
      }}>
        {task.description}
      </p>

      {/* Skills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {task.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
        {task.skills.length > 3 && (
          <span className="skill-tag" style={{ color: '#666' }}>
            +{task.skills.length - 3}
          </span>
        )}
      </div>

      {/* Footer: Budget + Deadline */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        paddingTop: 12,
        borderTop: '1px solid #333'
      }}>
        <div style={{ color: '#4caf50', fontSize: 14, fontWeight: 500 }}>
          <span>{task.budget} USDT</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#888', fontSize: 12 }}>
          <ClockCircleOutline />
          <span>{task.deadline}</span>
        </div>
      </div>
    </div>
  );
};
