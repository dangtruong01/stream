import { useInfiniteQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import Empty from '@/components/common/Empty';
import Flex from '@/components/common/Flex';
import Typography from '@/components/common/Typography';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { eventService } from '@/services/event';

import VoteCard from './VoteCard';

interface VoteCardGridProps {
  isForDisplay?: boolean;
}

const VoteCardGrid = ({ isForDisplay }: VoteCardGridProps) => {
  const [cate] = useQueryParam('category', withDefault(StringParam, ''));
  const { ref: loadMoreRef, inView } = useInView();

  const { data, fetchNextPage, isError, isFetchingNextPage } = useInfiniteQuery(
    {
      queryKey: ['market-list', cate],
      queryFn: ({ pageParam = 1 }) =>
        eventService.getEvent({
          page: pageParam,
          limit: 12,
          category: cate === 'All' || '🔥 Trending' ? '' : cate,
        }),
      initialPageParam: 1,
      getNextPageParam: (lastPage, pages) => {
        if (lastPage.data.meta && lastPage.data.meta.itemCount < 12)
          return undefined;
        return pages.length + 1;
      },
    },
  );

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [inView]);

  if (isError || !data || data.pages[0].data.items.length === 0) {
    return <Empty content="No market found" className="py-30" />;
  }

  const allMarkets = data.pages.flatMap((page) => page.data.items);
  const displayMarkets = isForDisplay ? allMarkets.slice(0, 12) : allMarkets;

  return (
    <div className="pb-14">
      <div className="flex justify-between">
        <p className="text-text-a50 font-semibold">🎰 All Bets</p>
        <div className="text-text-a100 all-center h-7 gap-x-1">
          <p className="text-12 text-nowrap">Sort by:</p>
          <Select>
            <SelectTrigger className="px-2 text-xs py-0.5">
              <SelectValue placeholder="Name" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Name">Name</SelectItem>
              <SelectItem value="Latest">Latest</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-autoFill w-full gap-4 py-5 lg:gap-6 lg:py-6">
        {displayMarkets.map((market) => (
          <VoteCard key={market.id} data={market} />
        ))}
      </div>
      {!isForDisplay && (
        <div ref={loadMoreRef} className="h-10 mt-4">
          {isFetchingNextPage && (
            <Typography.Text>Loading more...</Typography.Text>
          )}
        </div>
      )}
      {isForDisplay && (
        <Flex className="mt-3 mx-auto gap-x-3 justify-center">
          <div className="relative">
            <Flex className="gap-x-1">
              <Link href="/markets" className="font-semibold flex gap-x-1">
                <Typography.Text
                  className="flex items-center gap-x-1 text-white"
                  size={14}
                  weight="semibold"
                >
                  Show more
                </Typography.Text>
                <ChevronRight className="text-white size-4" />
              </Link>
            </Flex>
          </div>
        </Flex>
      )}
      <div className="h-14 w-full bg-[linear-gradient(180deg,rgba(12,18,25,0.3)_0%,rgba(18,28,38,0.05)_100%)] absolute bottom-0 left-0 z-10" />
    </div>
  );
};

export default VoteCardGrid;
