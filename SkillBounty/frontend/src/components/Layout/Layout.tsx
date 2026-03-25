import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { TabBar } from 'antd-mobile';
import { 
  UnorderedListOutline, 
  AddOutline, 
  UserOutline,
  SetOutline,
  SearchOutline
} from 'antd-mobile-icons';

export const Layout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { key: '/tasks', title: '任务', icon: <UnorderedListOutline /> },
    { key: '/tasks/new', title: '发布', icon: <AddOutline /> },
    { key: '/skills', title: '市场', icon: <SearchOutline /> },
    { key: '/agents', title: 'Agent', icon: <SetOutline /> },
    { key: '/profile', title: '我的', icon: <UserOutline /> },
  ];

  const showTabBar = ['/tasks', '/my-tasks', '/skills', '/agents', '/profile'].includes(location.pathname);

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      background: '#0f0f0f'
    }}>
      <div style={{ flex: 1, overflow: 'auto', background: '#0f0f0f' }}>
        <Outlet />
      </div>
      {showTabBar && (
        <TabBar 
          activeKey={location.pathname} 
          onChange={(key) => navigate(key)}
          style={{ 
            background: '#1a1a1a',
            borderTop: '1px solid #333'
          }}
        >
          {tabs.map((tab) => (
            <TabBar.Item 
              key={tab.key} 
              icon={tab.icon} 
              title={tab.title}
              style={{ color: '#888' }}
            />
          ))}
        </TabBar>
      )}
    </div>
  );
};
