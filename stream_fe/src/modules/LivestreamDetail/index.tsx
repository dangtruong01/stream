'use client';

import { useParams } from 'next/navigation';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAccount } from 'wagmi';

import { defaultImg } from '@/constants/defaultImg';
import {
  livestreamDetailMock,
  livestreamDetailMockLive2,
} from '@/mocks/mockLivestreamDetail';
import { useLivestreamStore } from '@/store/livestreamStore';
import { selectProfile } from '@/store/profileSlice';

import { MarketsWatchList } from '../MarketDetails/components/WatchList';
import Comments from './components/Comments';
import Information from './components/Information';
import Option from './components/Option';

const LivestreamDetailPage = () => {
  const params = useParams<{ id: string }>();
  const { isLoggedIn, profile } = useSelector(selectProfile);
  const account = useAccount();
  const livestreams = useLivestreamStore((s) => s.livestreams);
  const createdLive = livestreams[livestreams.length - 1];

  const livestreamDetailData = useMemo(() => {
    if (params.id === '1' && profile && account) {
      return {
        ...livestreamDetailMock,
        id: 1,
        title: createdLive?.streamTitle || 'Live trading',
        description: createdLive?.rule || 'Description livestream',
        about: createdLive?.about || 'About livestream',
        stats: {
          volume: '0',
          volumeChange: '0%',
          totalBets: '0',
          totalBetsChange: '0%',
          holders: '0',
          holdersChange: '0%',
          betsCreated: '0',
          betsCreatedChange: '0%',
        },
        username: account.address || profile?.username || profile.address,
        author: {
          username: account.address || profile?.username || profile.address,
          avatar: profile?.avatar || defaultImg,
        },
        comments: [],
        chats: [],
        bets: [],
      };
    }
    if (params.id === '2') {
      return {
        ...livestreamDetailMockLive2,
        sourceUrl: '/video/trade.mp4',
      };
    }
    if (params.id === '3') {
      return {
        ...livestreamDetailMock,
        sourceUrl: 'https://www.youtube.com/watch?v=wqLzLdVEXe4',
      };
    }
    return {
      ...livestreamDetailMock,
      sourceUrl: 'https://www.youtube.com/watch?v=p4QG59y6FGE',
    };
  }, [params.id, createdLive, profile, account]);

  return (
    <div className="flex ">
      <div className="flex-1 flex">
        <div className="hidden-mobile sticky top-2 lg:top-[4.75rem]">
          {isLoggedIn && <MarketsWatchList />}
        </div>
        <div className="w-full">
          {/* @ts-ignore */}
          <Information livestreamDetail={livestreamDetailData} />
          <Comments />
        </div>
      </div>
      <div className="w-[451px]">
        <Option livestreamDetailData={livestreamDetailData} />
      </div>
    </div>
  );
};

export default LivestreamDetailPage;
