import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Flex from '@/components/common/Flex';
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { BetOutcomeType } from '@/enums/bet-status';
import { MarketService } from '@/services/markets';
import type { TBetItem } from '@/services/markets/types';
import { setBet } from '@/store/betSlice';
import { handleBignumber } from '@/utils/handleBignumber';

import MarketsDetail from './Detail';

interface MultiOutcomeProps {
  market: TBetItem;
  onChangeMarket: (marketId: string) => void;
  imgEvent: string;
}
const MultiOutcome: React.FC<MultiOutcomeProps> = ({
  market,
  onChangeMarket,
  imgEvent,
}) => {
  const dispatch = useDispatch();
  const betState = useSelector((state: any) => state.bet);

  const { data: betData } = useQuery({
    queryKey: ['bet', market.id],
    queryFn: async () => MarketService.getMarketDetails(market.id),
    enabled: !!market.id,
  });
  const changePercent = useMemo(() => {
    if (!betData) return null;
    const yesOutcome = betData.outcomes.find(
      (outcome) => outcome.type === BetOutcomeType.YES,
    );
    const noOutcome = betData.outcomes.find(
      (outcome) => outcome.type === BetOutcomeType.NO,
    );
    return {
      yes: Number(handleBignumber.divideDecimal(yesOutcome?.bidPrice || 0)),
      no: Number(handleBignumber.divideDecimal(noOutcome?.bidPrice || 0)),
    };
  }, [betData]);

  const onBetClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    betType: 'YES' | 'NO',
  ) => {
    event?.stopPropagation();
    onChangeMarket(market.id);
    dispatch(
      setBet({
        ...betState,
        type: BetOutcomeType[betType],
      }),
    );
  };
  return (
    <AccordionItem
      key={market.id}
      value={market.id}
      className="border-b border-border-d600"
    >
      <AccordionTrigger className="py-2.5">
        <div className="flex justify-between w-full items-center">
          <div className="flex-1 flex justify-between pr-6 items-center">
            <div className="flex gap-x-2">
              <Image
                src={market?.image || imgEvent}
                alt="market_img"
                width={400}
                height={60}
                className="rounded-lg size-10 object-cover"
              />
              <div>
                <p className="text-text font-medium">{market?.name}</p>
                <p className="text-text-a100 text-[13px]">
                  {market.conditions_str}{' '}
                </p>
              </div>
            </div>
            <div className="space-x-1">
              <span className="text-text font-semibold text-xl">
                {changePercent?.yes}%
              </span>
              {/* <span className="text-[13px] font-normal">+12</span> */}
            </div>
          </div>
          <Flex className="justify-center w-[230px]">
            <Button
              variant="bet_yes"
              className="w-full"
              onClick={(e) => onBetClick(e, 'YES')}
            >
              Yes {changePercent?.yes}¢
            </Button>

            <Button
              variant="bet_no"
              className="w-full"
              onClick={(e) => onBetClick(e, 'NO')}
            >
              No {changePercent?.no}¢
            </Button>
          </Flex>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        {betData && <MarketsDetail bet={betData} type="multiple" />}
      </AccordionContent>
    </AccordionItem>
  );
};

export default MultiOutcome;
