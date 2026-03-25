import { useState, useCallback } from 'react';
import { createConfig, http, WagmiProvider, useAccount, useConnect, useDisconnect, useSignMessage } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { mainnet, sepolia } from 'wagmi/chains';

// Wagmi 配置
const config = createConfig({
  chains: [mainnet, sepolia],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
  connectors: [injected()],
});

export { config, WagmiProvider };

// 钱包连接 Hook
export function useWallet() {
  const { address, isConnected, chainId } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();
  
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectWallet = useCallback(async () => {
    try {
      setIsConnecting(true);
      setError(null);
      await connect({ connector: injected() });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect');
    } finally {
      setIsConnecting(false);
    }
  }, [connect]);

  const disconnectWallet = useCallback(() => {
    disconnect();
  }, [disconnect]);

  // 签名验证（用于登录）
  const signAuthMessage = useCallback(async (message: string) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }
    return signMessageAsync({ message });
  }, [address, signMessageAsync]);

  return {
    address,
    isConnected,
    chainId,
    isConnecting,
    error,
    connectWallet,
    disconnectWallet,
    signAuthMessage,
  };
}

// 格式化地址
export function formatAddress(address?: string, chars: number = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}
