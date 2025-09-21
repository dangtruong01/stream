'use client';

import {
  dehydrate,
  HydrationBoundary,
  useQueryClient,
} from '@tanstack/react-query';
import dynamic from 'next/dynamic';

import Container from '@/components/common/Container';
import { MarketTab } from '@/modules/Home/components/MarketTab';

import Livestreams from '../Home/components/Livestreams';
import LivestreamsSwiper from '../Home/components/LivestreamsSwiper';

const VoteCardGrid = dynamic(
  () => import('@/modules/Home/components/VoteCardGrid'),
  {
    ssr: false,
  },
);

export default function MarketsModule() {
  const queryClient = useQueryClient();
  return (
    <section>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <MarketTab showSubTabs={false} />
      </HydrationBoundary>
      <LivestreamsSwiper />
      <Container size="sm">
        <Livestreams />
        <VoteCardGrid />
      </Container>
    </section>
  );
}
