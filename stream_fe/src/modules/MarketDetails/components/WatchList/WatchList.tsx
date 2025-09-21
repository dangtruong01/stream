import { ScrollArea } from '@radix-ui/react-scroll-area';
import { CircleMinusIcon, PanelLeftOpen } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import Flex from '@/components/common/Flex';
import IconButton from '@/components/common/IconButton';
import Stack from '@/components/common/Stack';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { defaultImg } from '@/constants/defaultImg';
import { useWatchList } from '@/contexts/watchlistContext';
import { cn } from '@/lib/utils';
import ViewAll from '@/modules/Home/components/ViewAll';
import { getRandomNumber } from '@/utils/random';

const MarketsWatchList = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { watchlistData, deleteWatchlist } = useWatchList();

  const percentRandom = getRandomNumber(4, 40) - 36;
  return (
    <div>
      {watchlistData?.length > 0 && (
        <aside
          className={`sticky flex flex-col top-[4.75rem] bg-theme-d800 px-6 pr-3 py-5 ${isSidebarOpen ? 'w-[280px]' : 'w-[80px]'} h-[calc(100vh-4.75rem)] border-r border-solid border-border-d600 overflow-hidden transition-all`}
        >
          <Flex className="relative justify-start mb-4">
            <div>
              <IconButton
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="aspect-1 size-10"
              >
                <PanelLeftOpen
                  size={20}
                  className={`${isSidebarOpen ? 'rotate-180' : ''} text-primary-a500`}
                />
              </IconButton>
            </div>
          </Flex>

          <ScrollArea className="h-full pr-3 overflow-x-hidden no-scrollbar">
            {watchlistData.map((item) => (
              <Stack
                key={item.id}
                className={`${isSidebarOpen ? 'mb-0' : 'mb-4'} transition-all`}
              >
                <Flex
                  className={cn(
                    'items-start gap-3 justify-between hover:bg-theme-d700 p-0 hover:rounded-lg',
                    isSidebarOpen && 'p-2',
                  )}
                >
                  <Link href={`/markets/${item.eventId}`} className="flex-0">
                    <Avatar isRounded className="w-[2.5rem] h-auto aspect-1">
                      <AvatarImage src={item.event?.image ?? defaultImg} />
                      <AvatarFallback />
                    </Avatar>
                  </Link>
                  <div
                    className={`overflow-hidden flex-1 ${isSidebarOpen ? 'scale-1' : 'scale-0 h-0'}`}
                  >
                    <Typography.Text
                      size={12}
                      className="line-clamp-2 font-semibold mb-1 text-white"
                    >
                      {item.event.name}
                    </Typography.Text>
                    <div className="flex gap-x-1 items-center">
                      <p className="text-[11px] text-accents-yellow">
                        {item.event.volume} Vol
                      </p>
                      <Badge
                        variant={percentRandom > 0 ? 'green' : 'red'}
                        className="py-0 rounded-2xl !text-[8px]"
                      >
                        {percentRandom}%
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    className={`p-0 ${isSidebarOpen ? 'scale-1' : 'scale-0'}`}
                    onClick={() => {
                      deleteWatchlist(item.eventId);
                    }}
                  >
                    <CircleMinusIcon size={14} className="text-text-a100" />
                  </Button>
                </Flex>
              </Stack>
            ))}

            {watchlistData?.length > 5 &&
              (isSidebarOpen ? (
                <ViewAll
                  className="text-text-a100 hover:after:h-0"
                  link="/profile?tab=watchlist"
                />
              ) : (
                <Flex className="justify-center">
                  <IconButton className="aspect-1 size-10">
                    <Svg src="/icons/three_dots.svg" />
                  </IconButton>
                </Flex>
              ))}
          </ScrollArea>
        </aside>
      )}
    </div>
  );
};

export default MarketsWatchList;
