'use client';

import dynamic from 'next/dynamic';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import Container from '@/components/common/Container';
import Stack from '@/components/common/Stack';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import withAuth from '@/components/withAuth';

import { Statistics } from './components/Statistics';

const Information = dynamic(
  () => import('./components/Information/Information'),
  {
    ssr: false,
  },
);
const Positions = dynamic(() => import('./components/Positions/Positions'), {
  ssr: false,
});
const OpenOrder = dynamic(() => import('./components/OpenOrder/OpenOrder'), {
  ssr: false,
});
const Activity = dynamic(() => import('./components/Activity/Activity'), {
  ssr: false,
});
const Watchlist = dynamic(() => import('./components/Watchlist/Watchlist'), {
  ssr: false,
});
const BetsCreated = dynamic(
  () => import('./components/BetsCreated/BetsCreated'),
  { ssr: false },
);
const Mention = dynamic(() => import('./components/Mention/Mention'), {
  ssr: false,
});
const Profile = () => {
  const [tab, setTab] = useQueryParam(
    'tab',
    withDefault(StringParam, 'positions'),
  );
  const tabProfile = [
    { value: 'positions', title: 'Positions', panel: <Positions /> },
    { value: 'order', title: 'Open Order', panel: <OpenOrder /> },
    { value: 'activity', title: 'Activities', panel: <Activity /> },
    { value: 'watchlist', title: 'Watchlists', panel: <Watchlist /> },
    { value: 'bets_created', title: 'My Bets', panel: <BetsCreated /> },
    { value: 'mention', title: 'Mentions', panel: <Mention /> },
  ];
  return (
    <Container className="max-w-[50rem] py-10">
      <Stack className="gap-y-5 px-5 lg:px-0">
        <Information />
        <Statistics />
        <Tabs defaultValue={tab} className="w-full">
          <TabsList className="mb-5 overflow-x-auto overflow-y-hidden no-scrollbar">
            {tabProfile.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                onClick={() => setTab(item.value)}
              >
                {item.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabProfile.map((item) => (
            <TabsContent key={item.value} value={item.value} className="mt-0">
              {item.panel}
            </TabsContent>
          ))}
        </Tabs>
      </Stack>
    </Container>
  );
};

export default withAuth(Profile);
