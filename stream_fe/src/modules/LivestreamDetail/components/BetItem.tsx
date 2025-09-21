'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import React, { useMemo } from 'react';

import { BetOutcomeType } from '@/enums/bet-status';
import VoteCard from '@/modules/Home/components/VoteCardGrid/VoteCard';
import { MarketsActionForm } from '@/modules/MarketDetails/components/ActionForm';
import { SingleBetOrderBook } from '@/modules/MarketDetails/components/SingleBetOrderBook';
import { MarketService } from '@/services/markets';
import type { TSideType } from '@/services/markets/types';
import type { LivestreamBet } from '@/types/livestream';
import { handleBignumber } from '@/utils/handleBignumber';

import { BettingChart } from './BettingChart';
import { Holders } from './Holders';

interface IBetItem {
  bet: LivestreamBet;
  onSelectBet: (bet: LivestreamBet | null) => void;
}
const BetItem: React.FC<IBetItem> = ({ bet, onSelectBet }) => {
  const selectedMarketId = bet.id.toString();
  const { data: marketDetailData } = useQuery({
    queryKey: ['marketDetail', selectedMarketId],
    queryFn: async () =>
      MarketService.getMarketDetails(selectedMarketId.toString() || ''),
    enabled: !!selectedMarketId,
    refetchInterval: 15000,
  });
  const { data: orderBookData } = useQuery({
    queryKey: ['orderBookData', bet.id],
    queryFn: () => MarketService.getOrderBook(selectedMarketId),
    enabled: !!bet.id,
    refetchInterval: 5000,
  });
  const voteData = {
    id: bet.eventId,
    name: bet.content,
    volume: bet.volume,
    image: bet.author.avatar,
  };
  const betState = {
    type: BetOutcomeType.YES,
  };
  const formattedOrderBook = useMemo(() => {
    const betType = betState.type;
    const bidType = `bid${betType}` as TSideType;
    const askType = `ask${betType}` as TSideType;
    let cumulativeAsksTotal = 0;
    let cumulativeBidsTotal = 0;

    const asks = orderBookData?.data?.[askType]?.map((ask) => {
      const currentTotal =
        Number(handleBignumber.divideDecimal(ask.price ?? 0)) *
        Number(handleBignumber.divideDecimal(ask.liquidity, 0));
      cumulativeAsksTotal += currentTotal;

      return {
        price: handleBignumber.divideDecimal(ask.price ?? 0),
        liquidity: handleBignumber.divideDecimal(ask.liquidity, 0),
        total: cumulativeAsksTotal / 100,
      };
    });

    const bids = orderBookData?.data?.[bidType]?.map((bid) => {
      const currentTotal =
        Number(handleBignumber.divideDecimal(bid.price ?? 0)) *
        Number(handleBignumber.divideDecimal(bid.liquidity, 0));

      cumulativeBidsTotal += currentTotal;

      return {
        price: handleBignumber.divideDecimal(bid.price ?? 0),
        liquidity: handleBignumber.divideDecimal(bid.liquidity, 0),
        total: cumulativeBidsTotal / 100,
      };
    });

    return {
      asks,
      bids,
    };
  }, [orderBookData?.data, betState.type]);
  return (
    <div className="text-white ">
      <div
        className="flex gap-x-1 items-center px-3 py-2 cursor-pointer"
        onClick={() => onSelectBet(null)}
      >
        <ChevronLeft size={16} />
        <p className="text-[13px] font-medium">Back</p>
      </div>
      <div className="px-3 mb-3">
        {/* @ts-ignore */}
        <VoteCard data={voteData} isLive />
      </div>
      <div className="px-3">
        {marketDetailData && (
          <div>
            <MarketsActionForm
              image={marketDetailData.image}
              startTime={marketDetailData.startTime}
              endTime={marketDetailData.endTime}
              payoutOn={marketDetailData.payoutTime}
              imgEvent={voteData.image}
              selectedMarketId={selectedMarketId.toString()}
            />
            <SingleBetOrderBook
              type={betState.type}
              data={formattedOrderBook}
              lastNoPrice={marketDetailData.lastNoPrice}
              lastYesPrice={marketDetailData.lastYesPrice}
            />
          </div>
        )}
        <BettingChart />
        <Holders />
      </div>
    </div>
  );
};

export default BetItem;
