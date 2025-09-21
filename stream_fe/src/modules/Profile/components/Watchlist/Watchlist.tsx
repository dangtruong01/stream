import Link from 'next/link';
import React from 'react';

import Empty from '@/components/common/Empty';
import Flex from '@/components/common/Flex';
import Stack from '@/components/common/Stack';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { defaultImg } from '@/constants/defaultImg';
import { useWatchList } from '@/contexts/watchlistContext';

const Watchlist = () => {
  const { watchlistData, deleteWatchlist } = useWatchList();

  if (watchlistData?.length === 0) {
    return <Empty content="No watchlist found" />;
  }
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4">
      {watchlistData.map((item) => (
        <Stack key={item.id} className={` transition-all`}>
          <Flex className="items-start gap-3 justify-between">
            <Link href={`/markets/${item.eventId}`} className="mb-4 size-10">
              <Avatar isRounded={false} className="size-10 h-auto aspect-1">
                <AvatarImage src={item.event?.image ?? defaultImg} />
                <AvatarFallback />
              </Avatar>
            </Link>
            <div className="flex-1">
              <Typography.Text size={15} className="line-clamp-2 ">
                {item.event.name}
              </Typography.Text>
              <div className="flex gap-x-1">
                <Typography.Text
                  size={13}
                  className="line-clamp-1 text-text-sublest"
                >
                  {item.event.description}
                </Typography.Text>
                <Typography.Text
                  size={13}
                  className="line-clamp-1 text-text-support-match"
                >
                  {item.event.volume}¢
                </Typography.Text>
              </div>
            </div>
            <Button
              variant="ghost"
              className="p-0"
              onClick={() => {
                deleteWatchlist(item.eventId);
              }}
            >
              <Svg src="/icons/remove_circle_outline.svg" />
            </Button>
          </Flex>
          <div className="overflow-hidden}">
            {/* TODO: Update when we have multiple bets */}
            {/* <Typography.Text size={13} className="inline-flex gap-2">
                  <span className="text-text-a100">Jhonny</span>
                  <span className="text-text-support-match">11</span>
                  <span className="text-text-support-green">+2</span>
                </Typography.Text> */}
          </div>
        </Stack>
      ))}
    </div>
  );
};

export default Watchlist;
