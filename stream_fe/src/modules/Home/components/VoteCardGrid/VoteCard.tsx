'use client';

import { get } from 'lodash';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next-nprogress-bar';
import { useDispatch, useSelector } from 'react-redux';

import { AddWatchListButton } from '@/components/common/AddWatchListButton';
import Flex from '@/components/common/Flex';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { defaultImg } from '@/constants/defaultImg';
import { BetOutcomeType } from '@/enums/bet-status';
import { useEventDetail } from '@/hooks/useEventDetail';
import type { TBetGirdItem } from '@/services/markets/types';
import { setBet } from '@/store/betSlice';
import { selectProfile } from '@/store/profileSlice';
import { formatNumber } from '@/utils/formatNumber';
import { handleBignumber } from '@/utils/handleBignumber';

import Stack from '../../../../components/common/Stack';
import { Skeleton } from '../../../../components/ui/skeleton';
import MultibetPopover from './MultibetPopover';

export const VoteCardSkeleton = () => {
  return (
    <div className="p-4 rounded-lg relative bg-theme-d800">
      <Flex className="gap-x-4">
        <Skeleton className="size-12" />
        <div className="w-full shrink-[999]">
          <Stack className="gap-1">
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-[70%] h-4" />
          </Stack>
          <Flex className="text-text-sublest mt-2">
            <Skeleton className="w-[40%] h-3" />
            <Skeleton className="w-[60%] h-3" />
          </Flex>
        </div>
      </Flex>
      <div className="my-4 relative">
        <Skeleton className="w-full h-13" />
      </div>
      <Flex>
        <Skeleton className="w-full h-9" />
        <Skeleton className="w-full h-9" />
      </Flex>
    </div>
  );
};

interface VoteCardProps {
  data: TBetGirdItem;
  isLive?: boolean;
}

const VoteCard = ({ data, isLive }: VoteCardProps) => {
  const { id, name, volume } = data;
  const { isLoggedIn } = useSelector(selectProfile);
  const dispatch = useDispatch();
  const betState = useSelector((state: any) => state.bet);
  const router = useRouter();
  const { data: voteData } = useEventDetail(id);
  const marketsData = get(voteData, 'markets', []);
  const yesPrice = get(marketsData[0], 'lastYesPrice', '0');
  const onBetClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    betType: 'YES' | 'NO',
  ) => {
    event?.stopPropagation();
    dispatch(
      setBet({
        ...betState,
        type: BetOutcomeType[betType],
      }),
    );
    router.push(`/markets/${id}`);
  };
  const renderListBet = () => {
    if (marketsData.length === 1) {
      return (
        <div
          className={`mt-4 p-3 rounded-lg bg-shader-s600 border border-shader-s500 ${!isLive && 'mb-4'}`}
        >
          <Flex className="mb-2">
            <Typography.Text size={12} className="text-text-a50 flex gap-x-0.5">
              <p className="text-alert-success-main font-semibold">
                {handleBignumber.divideDecimal(yesPrice || 0)}%
              </p>{' '}
              chances
            </Typography.Text>
          </Flex>

          <div className="w-full h-2 rounded-md bg-shader-s400">
            <div
              className="h-full bg-alert-success-main rounded-md"
              style={{
                width: `${Number(handleBignumber.divideDecimal(yesPrice || 0))}%`,
              }}
            />
          </div>
        </div>
      );
    }
    return <MultibetPopover marketsData={marketsData} />;
  };

  return (
    <div
      role="presentation"
      className="p-4 rounded-lg relative bg-theme-d700 hover:shadow-card-bet-home transition-all duration-150"
    >
      <div className="relative">
        <Flex className="gap-x-4">
          <Image
            src={data.image || defaultImg}
            width={300}
            height={300}
            alt="avatar"
            className="object-cover w-12 h-12 rounded-lg"
          />
          <div className="flex-1">
            <Link href={`/markets/${id}`}>
              <Typography.Text
                size={15}
                className="text-white !font-bold text-left line-clamp-2 hover:underline underline-offset-2"
              >
                {name}
              </Typography.Text>
            </Link>
          </div>
        </Flex>
        <Flex className="text-text-sublest mt-3">
          <Badge variant="green">
            $
            {formatNumber.formatToUnit(
              handleBignumber.divideDecimal(volume, 6),
            )}{' '}
            Vol
          </Badge>

          {voteData && (
            <Badge variant="default" className="size-6 all-center">
              <AddWatchListButton
                bet={voteData}
                showText={false}
                showIcon={isLoggedIn}
              />
            </Badge>
          )}
        </Flex>
        {renderListBet()}
        {!isLive && (
          <Flex>
            <Button
              variant="bet_yes"
              className="w-full group gap-x-1"
              onClick={(e) => onBetClick(e, 'YES')}
            >
              Yes
              <Svg
                src="/icons/trending_up.svg"
                className="w-0 group-hover:w-4 transition-all duration-150 ease-linear group-focus:w-0"
              />
            </Button>
            <Button
              variant="bet_no"
              className="w-full group gap-x-1"
              onClick={(e) => onBetClick(e, 'NO')}
            >
              No
              <Svg
                src="/icons/trending_down.svg"
                className="w-0 group-hover:w-4 transition-all duration-150 ease-linear group-focus:w-0"
              />
            </Button>
          </Flex>
        )}
      </div>
    </div>
  );
};

export default VoteCard;
