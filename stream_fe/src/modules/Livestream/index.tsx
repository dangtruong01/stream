import React from 'react';

import Container from '@/components/common/Container';

import Livestreams from '../Home/components/Livestreams';
import { MarketTab } from '../Home/components/MarketTab';

const LivestreamPage = () => {
  return (
    <div>
      <MarketTab />
      <Container size="sm" className="bg-theme-d900 relative mt-6">
        <Livestreams isList />
      </Container>
    </div>
  );
};

export default LivestreamPage;
