'use client';

import '@mysten/dapp-kit/dist/index.css';

import {
  createNetworkConfig,
  SuiClientProvider,
  WalletProvider,
} from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import {
  defaultShouldDehydrateQuery,
  isServer,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ConnectKitProvider } from 'connectkit';
import { AppProgressBar as ProgressBar } from 'next-nprogress-bar';
import NextAdapterApp from 'next-query-params/app';
import { Suspense } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { QueryParamProvider } from 'use-query-params';
import { WagmiProvider } from 'wagmi';

import { ConnectWalletProvider } from '@/components/connectWallet/useWallet';
import configs from '@/configs';
import { config } from '@/configs/wagmi';
import { ThemeProvider } from '@/contexts/themeContext';
import { WatchListProvider } from '@/contexts/watchlistContext';
import store, { persistor } from '@/store';

// Config options for the networks you want to connect to
const { networkConfig } = createNetworkConfig({
  mainnet: { url: getFullnodeUrl('mainnet') },
  testnet: { url: getFullnodeUrl('testnet') },
});
interface ProvidersProps {
  children: React.ReactElement;
}
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: false,
        notifyOnChangeProps: 'all',
      },
      dehydrate: {
        // include pending queries in dehydration
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === 'pending',
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (isServer) {
    // Server: always make a new query client
    return makeQueryClient();
  }
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}
export default function Providers({ children }: Readonly<ProvidersProps>) {
  const queryClient = getQueryClient();

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <Suspense>
        <QueryParamProvider adapter={NextAdapterApp}>
          <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
              <ConnectKitProvider>
                <Provider store={store}>
                  <PersistGate loading={null} persistor={persistor}>
                    <SuiClientProvider
                      networks={networkConfig}
                      defaultNetwork={configs.network}
                    >
                      <WalletProvider
                        autoConnect
                        storageKey="mysten-dapp-wallet"
                      >
                        <ConnectWalletProvider>
                          <WatchListProvider>{children}</WatchListProvider>
                        </ConnectWalletProvider>
                      </WalletProvider>
                    </SuiClientProvider>
                    <ProgressBar
                      height="2px"
                      color="#97FCE4"
                      options={{ showSpinner: false }}
                      shallowRouting
                    />
                    <ReactQueryDevtools />
                  </PersistGate>
                </Provider>
              </ConnectKitProvider>
            </QueryClientProvider>
          </WagmiProvider>
        </QueryParamProvider>
      </Suspense>
    </ThemeProvider>
  );
}
