import { defineChain } from 'viem';
import { createConfig, http } from 'wagmi';
import { coinbaseWallet, injected, metaMask } from 'wagmi/connectors';
// Define HyperEVM Testnet chain
export const hyperEvmTestnet = defineChain({
  id: 998,
  name: 'HyperEVM Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.hyperliquid-testnet.xyz/evm'],
    },
  },
  blockExplorers: {
    default: {
      name: 'HyperEVM Explorer',
      url: 'https://app.hyperliquid-testnet.xyz/explorer',
    },
  },
  testnet: true,
});

// Wagmi config
export const config = createConfig({
  chains: [hyperEvmTestnet],
  connectors: [injected(), metaMask(), coinbaseWallet()],
  transports: {
    [hyperEvmTestnet.id]: http(),
  },
});

declare module 'wagmi' {
  interface Register {
    config: typeof config;
  }
}
