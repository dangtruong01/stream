import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from 'react';

import { CHART_COLORS } from '@/constants/colors';
import { defaultImg } from '@/constants/defaultImg';
import { eventService } from '@/services/event';
import { MarketService } from '@/services/markets';
import type { TEventType } from '@/types/common';
import { handleBignumber } from '@/utils/handleBignumber';

import Flex from '../Flex';
import Stack from '../Stack';
import Typography from '../Typography';

interface ILinkBoxProps {
  eventId: string;
  href: string;
  title?: string;
  bet?: {
    type: TEventType;
  };
}

const LinkBox = ({ eventId, href, title, bet }: ILinkBoxProps) => {
  const { data: eventDetailData } = useQuery({
    queryKey: ['bet', eventId],
    queryFn: async () => eventService.getEventDetails(eventId),
    enabled: !!eventId,
  });
  const { data: marketDetailData } = useQuery({
    queryKey: ['bet-market', eventDetailData?.markets?.[0]?.id],
    queryFn: async () => {
      const marketId = eventDetailData?.markets?.[0]?.id;
      if (!marketId) throw new Error('Market ID is undefined');
      return MarketService.getMarketDetails(marketId);
    },
    enabled: !!eventDetailData,
  });
  const betType = useMemo(() => {
    return bet?.type === 'single' ? 'Yes' : 'No';
  }, [bet]);
  const renderEventTitle = () => {
    if (!bet || !eventDetailData || !marketDetailData) return null;
    if (bet.type === 'single') {
      return (
        <div className="flex items-center gap-x-1">
          <span className="text-text text-2xl font-semibold">
            {Number(
              handleBignumber.divideDecimal(marketDetailData?.yesPrice || 0),
            )}
            %
          </span>
          <span className="text-text font-normal text-sm"> chance</span>
          {/* TODO: snapshot analytics */}
          {/* <span>+2%</span> */}
        </div>
      );
    }

    return (
      <div className="flex gap-x-2 flex-wrap">
        {eventDetailData.markets.slice(0, 4).map((market, index) => {
          return (
            <div
              key={market.id}
              className={`relative pl-2 text-xs font-medium flex gap-x-0.5 before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-4 before:w-0.5 before:rounded-lg ${
                CHART_COLORS.tailwind[index % CHART_COLORS.tailwind.length]
              }`}
            >
              {market.name}{' '}
              {Number(handleBignumber.divideDecimal(market.yesPrice || 0))}%
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Link href={href}>
      <Flex className={`rounded-md bg-btn-bet${betType} p-4`}>
        <div className="relative rounded-md overflow-hidden w-10 h-10">
          <Image src={eventDetailData?.image || defaultImg} alt="avt" fill />
        </div>
        <Stack>
          <Typography.Text size={15} className="text-text">
            {title}
          </Typography.Text>
          {bet ? (
            <div> {renderEventTitle()}</div>
          ) : (
            <Typography.Text size={13}>&nbsp;</Typography.Text>
          )}
        </Stack>
      </Flex>
    </Link>
  );
};

export default LinkBox;
