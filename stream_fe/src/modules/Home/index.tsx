/* eslint-disable no-void */

'use client';

import { useQueryClient } from '@tanstack/react-query';
import dynamic from 'next/dynamic';

import Container from '@/components/common/Container';

import Activity from './components/Activity';
import Livestreams from './components/Livestreams';
import LivestreamsSwiper from './components/LivestreamsSwiper';
import { MarketTab } from './components/MarketTab';
import { activityOptions } from './query_options/activity';
import { marketPopularOptions } from './query_options/market_popular';

const VoteCardGrid = dynamic(() => import('./components/VoteCardGrid/index'), {
  ssr: false,
});

export default function HomeModule() {
  const queryClient = useQueryClient();
  void queryClient.prefetchQuery(activityOptions);
  void queryClient.prefetchQuery(marketPopularOptions);
  return (
    <section>
      <MarketTab />
      <Activity />
      <Container size="sm" className="bg-theme-d900 relative">
        <LivestreamsSwiper />
        <Livestreams />
        <VoteCardGrid isForDisplay />
      </Container>
    </section>
  );
}
