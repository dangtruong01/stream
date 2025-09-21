/* eslint-disable no-nested-ternary */
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import { OrderBook } from '@/components/charts/OrderBook';
import Stack from '@/components/common/Stack';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Accordion } from '@/components/ui/accordion';
import { BetOutcomeType, EBetOpenStatus } from '@/enums/bet-status';
import { MarketTile } from '@/modules/MarketDetails/components/MarketTiles/MarketTiles';
import { SingleBetOrderBook } from '@/modules/MarketDetails/components/SingleBetOrderBook';
import { MarketService } from '@/services/markets';
import type { TBetItem, TSideType } from '@/services/markets/types';
import { selectProfile } from '@/store/profileSlice';
import type { TEventType } from '@/types/common';
import { handleBignumber } from '@/utils/handleBignumber';
import { toEST } from '@/utils/toEST';

interface IMarketsDetailProps {
  bet: TBetItem;
  type?: TEventType;
}

export default function MarketsDetail({ bet, type }: IMarketsDetailProps) {
  const { isLoggedIn } = useSelector(selectProfile);

  const betState = useSelector((state: any) => state.bet);

  const [betStatus, setBetStatus] = useState({
    title: EBetOpenStatus.OPEN,
    isActive: true,
  });

  // QUERIES
  const { data: orderBookData } = useQuery({
    queryKey: ['orderBookData', bet.id],
    queryFn: () => MarketService.getOrderBook(bet.id),
    enabled: !!bet.id,
    refetchInterval: 5000,
  });

  const { data: marketResultData, isLoading } = useQuery({
    queryKey: ['marketResultData', bet.id],
    queryFn: async () => MarketService.getMarketResult(bet.id as string),
    enabled: !!bet.id,
  });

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

  // EFFECTS
  // useEffect(() => {
  //   if (betState.type === BetOutcomeType.YES) {
  //     setVisibilityState([true, false]);
  //   } else {
  //     setVisibilityState([false, true]);
  //   }
  // }, [betState.type]);

  useEffect(() => {
    const now = new Date().getTime();
    const start = bet.startTime * 1000;
    const end = bet.endTime * 1000;

    if (now < start)
      setBetStatus({ title: EBetOpenStatus.UPCOMING, isActive: false });
    else if (now > end) {
      setBetStatus({ title: EBetOpenStatus.CLOSED, isActive: false });
    } else {
      setBetStatus({ title: EBetOpenStatus.OPEN, isActive: true });
    }
  }, [isLoggedIn, bet]);

  return (
    <div>
      <Stack className="gap-3">
        <Stack className="gap-0">
          {betStatus.isActive ? (
            <Accordion type="single" collapsible className="w-full lg:hidden">
              <MarketTile isSingleBet data={bet} />
            </Accordion>
          ) : (
            <div className="lg:hidden w-full">
              {!isLoading && (
                <Stack className="gap-0">
                  {betStatus.title === EBetOpenStatus.CLOSED &&
                    typeof marketResultData === 'string' && (
                      <div className="bg-theme-d700rounded-md p-2 w-fit mb-7">
                        <Svg
                          src="/icons/check_circle.svg"
                          className={`size-8 ${marketResultData === '1' ? 'text-text-support-match' : 'text-text-support-blue'}`}
                        />
                      </div>
                    )}

                  {betStatus.title === EBetOpenStatus.CLOSED &&
                    typeof marketResultData === 'object' && (
                      <div className="bg-theme-d700rounded-md p-2 w-fit mb-7">
                        <Svg src="/icons/alarm_on.svg" className={`size-8 `} />
                      </div>
                    )}

                  {betStatus.title === EBetOpenStatus.CLOSED &&
                    typeof marketResultData === 'object' && (
                      <Typography.Heading
                        size={28}
                        className="text-text-support-red mb-2"
                        weight="semibold"
                      >
                        Requesting
                      </Typography.Heading>
                    )}

                  {betStatus.title === EBetOpenStatus.CLOSED &&
                    typeof marketResultData === 'string' && (
                      <Typography.Heading
                        size={28}
                        className={`${marketResultData === '1' ? 'text-text-support-match' : 'text-text-support-blue'} mb-2`}
                        weight="semibold"
                      >
                        {betStatus.title}{' '}
                        {marketResultData === '1'
                          ? BetOutcomeType.YES
                          : BetOutcomeType.NO}
                      </Typography.Heading>
                    )}

                  {betStatus.title === EBetOpenStatus.UPCOMING && (
                    <Typography.Heading
                      size={28}
                      className={`${marketResultData ? 'text-text-support-match' : 'text-text-support-blue'} mb-2`}
                      weight="semibold"
                    >
                      {betStatus.title}{' '}
                    </Typography.Heading>
                  )}
                  <Typography.Text size={15} className="text-text-a100">
                    Projected payout will be on{' '}
                    {bet.payoutTime
                      ? format(
                          toEST(new Date(bet.payoutTime * 1000)),
                          'MMM dd, yyyy',
                        )
                      : ''}
                  </Typography.Text>
                </Stack>
              )}
            </div>
          )}

          {type === 'single' ? (
            <SingleBetOrderBook
              type={betState.type}
              data={formattedOrderBook}
              lastNoPrice={bet.lastNoPrice}
              lastYesPrice={bet.lastYesPrice}
            />
          ) : (
            <OrderBook
              type={betState.type}
              eventType="multiple"
              asks={formattedOrderBook?.asks}
              bids={formattedOrderBook?.bids}
              lastNoPrice={bet.lastNoPrice}
              lastYesPrice={bet.lastYesPrice}
            />
          )}
        </Stack>

        {/* <Button
          variant="ghost"
          className="text-text-support-blue pl-0 hover:bg-transparent active:bg-transparent"
        >
          2 more markets
          <span>
            <Svg src="/icons/chevron_right.svg" className="rotate-90" />
          </span>
        </Button> */}
      </Stack>
    </div>
  );
}
