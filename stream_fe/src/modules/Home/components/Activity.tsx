import { useSuspenseQuery } from '@tanstack/react-query';
import React from 'react';
import Marquee from 'react-fast-marquee';

import { CustomAvatar } from '@/components/common/CustomAvatar';
import { OrderService } from '@/services/orders';
import { handleBignumber } from '@/utils/handleBignumber';
import { truncate } from '@/utils/truncate';

const Activity = () => {
  const { data } = useSuspenseQuery({
    queryKey: ['activity'],
    queryFn: async () => {
      const result = await OrderService.getOrder({
        page: 1,
        limit: 5,
      });
      return result;
    },
    refetchInterval: 5000,
  });

  return (
    <div className="bg-theme-d700 p-2 w-full flex">
      <Marquee gradient gradientColor="rgba(22, 34, 45)">
        {data.items.map((item) => (
          <div
            key={item.id}
            className="flex px-3 py-2 gap-x-1 text-white text-14"
          >
            <CustomAvatar src={item.outcome.market.image} size="sm" />
            <p className="font-semibold"> {truncate(item.user.username, 50)}</p>
            <span>bought</span>
            <div
              className={`${item.outcome.type === 'Yes' ? 'text-accents-blue' : 'text-accents-yellow'} flex gap-x-1`}
            >
              <p>{item.outcome.type} </p>
              <span>
                {handleBignumber.divideDecimal(item.outcome.bidPrice)}¢
              </span>
            </div>
            <span>of</span>
            <span className="font-semibold">
              {truncate(item.user.username, 50)}
            </span>
          </div>
        ))}
      </Marquee>
    </div>
  );
};

export default Activity;
