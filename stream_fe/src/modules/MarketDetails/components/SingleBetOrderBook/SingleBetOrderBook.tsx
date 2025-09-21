import { usePathname } from 'next/navigation';
import React from 'react';

import { OrderBook } from '@/components/charts/OrderBook';
import Flex from '@/components/common/Flex';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { BetOutcomeType } from '@/enums/bet-status';

interface SingleBetOrderBookProps {
  type: BetOutcomeType;
  data: {
    asks?: {
      price: string;
      liquidity: string;
    }[];
    bids?: {
      price: string;
      liquidity: string;
    }[];
  };
  lastYesPrice?: string;
  lastNoPrice?: string;
}

const SingleBetOrderBook = ({
  type,
  data,
  lastYesPrice,
  lastNoPrice,
}: SingleBetOrderBookProps) => {
  const pathName = usePathname();
  const isLive = pathName.includes('livestream');
  console.log({
    data,
    lastNoPrice,
    lastYesPrice,
  });

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={isLive ? 'orderbook' : ''}
    >
      <AccordionItem value="orderbook">
        <AccordionTrigger>
          <Flex className="w-full justify-between">
            <Flex>
              <Typography.Text size={15} className="text-xs">
                Order book
              </Typography.Text>
              <Svg src="/icons/info_outline.svg" />
            </Flex>
            <Svg
              src="/icons/chevron_right.svg"
              className="rotate-90 h-4 w-4 opacity-50"
            />
          </Flex>
        </AccordionTrigger>
        <AccordionContent>
          <OrderBook
            type={type}
            asks={data?.asks}
            bids={data?.bids}
            lastYesPrice={lastYesPrice}
            lastNoPrice={lastNoPrice}
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default SingleBetOrderBook;
