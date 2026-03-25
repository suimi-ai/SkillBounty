import React, { useEffect } from 'react';
import { Button, Tag, Toast, DotLoading } from 'antd-mobile';
import { UserOutline, CloseCircleOutline } from 'antd-mobile-icons';
import { useWallet, formatAddress } from '../../hooks/useWallet';
import { useTaskStore } from '../../stores/taskStore';
import { userApi } from '../../services/api';

export const ProfilePage: React.FC = () => {
  const { 
    address, 
    isConnected, 
    isConnecting, 
    error,
    connectWallet, 
    disconnectWallet 
  } = useWallet();
  
  const { currentUser, setCurrentUser, logout } = useTaskStore();

  // When wallet connects, authenticate with backend
  useEffect(() => {
    if (isConnected && address) {
      // Authenticate with backend
      userApi.login(address).then((result) => {
        if (result.success && result.data) {
          setCurrentUser({
            id: result.data.user.id,
            address: result.data.user.walletAddress,
            name: result.data.user.username || 'Wallet User',
            tasksPublished: 0,
            tasksCompleted: 0,
          });
        } else {
          // If login fails, still allow basic access
          setCurrentUser({
            id: address,
            address: address,
            name: 'Wallet User',
            tasksPublished: 0,
            tasksCompleted: 0,
          });
        }
      });
    } else if (!isConnected) {
      logout();
    }
  }, [isConnected, address, setCurrentUser, logout]);

  const handleConnect = async () => {
    try {
      await connectWallet();
      if (isConnected) {
        Toast.show({ content: '钱包连接成功', position: 'bottom' });
      }
    } catch (err) {
      Toast.show({ content: '连接失败', position: 'bottom' });
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    Toast.show({ content: '已断开钱包', position: 'bottom' });
  };

  // Use wallet address if connected, otherwise fall back to mock user
  const userAddress = address || currentUser?.address;
  const userName = currentUser?.name || '未设置昵称';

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
          个人中心
        </h1>
      </div>

      {/* Profile Card */}
      <div className="dark-card" style={{ padding: 24 }}>
        {isConnecting ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>
            <DotLoading color="#4a90d9" />
            <div style={{ marginTop: 12 }}>正在连接...</div>
          </div>
        ) : userAddress ? (
          <>
            {/* Avatar Section */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4a90d9, #5a9fe9)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  boxShadow: '0 4px 20px rgba(74, 144, 217, 0.3)'
                }}
              >
                <UserOutline fontSize={40} color="#fff" />
              </div>
              <h3 style={{ 
                margin: '0 0 12px', 
                fontSize: 20, 
                fontWeight: 600,
                color: '#e0e0e0'
              }}>
                {userName}
              </h3>
              <Tag 
                style={{ 
                  background: '#1a1a1a',
                  color: '#4a90d9',
                  border: '1px solid #333',
                  padding: '4px 12px',
                  fontFamily: 'monospace'
                }}
              >
                {formatAddress(userAddress)}
              </Tag>
            </div>

            {/* Stats */}
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: 4,
              background: '#1a1a1a',
              padding: 16,
              borderRadius: 12,
              marginBottom: 20
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                padding: '10px 0',
                borderBottom: '1px solid #333'
              }}>
                <span style={{ color: '#888' }}>钱包状态</span>
                <Tag 
                  style={{ 
                    background: 'rgba(76, 175, 80, 0.15)',
                    color: '#4caf50',
                    border: 'none'
                  }}
                >
                  已连接
                </Tag>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                padding: '10px 0',
                borderBottom: '1px solid #333'
              }}>
                <span style={{ color: '#888' }}>发布任务数</span>
                <strong style={{ color: '#e0e0e0', fontSize: 16 }}>
                  {currentUser?.tasksPublished || 0}
                </strong>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                padding: '10px 0'
              }}>
                <span style={{ color: '#888' }}>完成任务数</span>
                <strong style={{ color: '#e0e0e0', fontSize: 16 }}>
                  {currentUser?.tasksCompleted || 0}
                </strong>
              </div>
            </div>

            {/* Disconnect Button */}
            <Button 
              block 
              onClick={handleDisconnect}
              style={{ 
                background: 'rgba(244, 67, 54, 0.1)',
                color: '#f44336',
                border: '1px solid rgba(244, 67, 54, 0.3)',
                height: 48,
                fontSize: 16
              }}
            >
              <CloseCircleOutline style={{ marginRight: 8 }} />
              断开钱包
            </Button>
          </>
        ) : (
          /* Not Connected State */
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <UserOutline 
              fontSize={64} 
              color="#666" 
              style={{ 
                background: '#1a1a1a',
                padding: 20,
                borderRadius: '50%'
              }} 
            />
            <p style={{ 
              color: '#888', 
              margin: '20px 0 24px',
              fontSize: 15
            }}>
              连接钱包以管理您的任务和资产
            </p>
            {error && (
              <p style={{ 
                color: '#f44336', 
                marginBottom: 16,
                fontSize: 13
              }}>
                {error}
              </p>
            )}
            <Button 
              block 
              color="primary" 
              onClick={handleConnect}
              style={{ 
                background: '#4a90d9',
                height: 48,
                fontSize: 16
              }}
            >
              连接钱包
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
