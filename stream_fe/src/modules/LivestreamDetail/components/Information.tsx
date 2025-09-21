import Image from 'next/image';
import { usePathname } from 'next/navigation';
import React, { useMemo, useState } from 'react';
import ReactPlayer from 'react-player';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import WebcamSetting from '@/modules/CreateLive/components/WebcamSetting';
import type { LivestreamDetail } from '@/types/livestream';
import { truncate } from '@/utils/truncate';

import { parseChangeValue } from '../ultil';
import { ContentSection } from './ContentSection';

interface InformationProps {
  livestreamDetail: LivestreamDetail;
}
interface StatCardProps {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
}
const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  isPositive,
}) => {
  return (
    <div className="bg-theme-d800 rounded-lg p-3">
      <div className="text-text-a100 text-xs mb-2">{label}</div>
      <div className="text-white text-13 font-semibold mb-1 flex gap-x-1 items-center">
        <p>{value}</p>
        <Badge
          variant={isPositive ? 'green' : 'red'}
          className="rounded-2xl py-0.5"
        >
          {change}
        </Badge>
      </div>
    </div>
  );
};
const Information = ({ livestreamDetail }: InformationProps) => {
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const pathName = usePathname();
  const onToggleFollow = (): void => {
    setIsFollowing((prev) => !prev);
  };
  const isCreate = pathName === '/create-live';
  const statsData = useMemo(
    () => [
      {
        label: 'Volume',
        value: livestreamDetail.stats.volume,
        change: livestreamDetail.stats.volumeChange,
        isPositive: parseChangeValue(livestreamDetail.stats.volumeChange),
      },
      {
        label: 'Total bets',
        value: livestreamDetail.stats.totalBets,
        change: livestreamDetail.stats.totalBetsChange,
        isPositive: parseChangeValue(livestreamDetail.stats.totalBetsChange),
      },
      {
        label: 'Holders',
        value: livestreamDetail.stats.holders,
        change: livestreamDetail.stats.holdersChange,
        isPositive: parseChangeValue(livestreamDetail.stats.holdersChange),
      },
      {
        label: 'Bet created',
        value: livestreamDetail.stats.betsCreated,
        change: livestreamDetail.stats.betsCreatedChange,
        isPositive: parseChangeValue(livestreamDetail.stats.betsCreatedChange),
      },
    ],
    [],
  );
  const renderCam = () => {
    if (isCreate) {
      return <WebcamSetting />;
    }
    return (
      <ReactPlayer
        src={livestreamDetail.sourceUrl}
        width="750"
        height="500"
        controls={false}
        playsInline
        muted
        playing
        className="w-full h-[512px]"
      />
    );
  };
  return (
    <div className="w-full">
      {renderCam()}
      <div className="px-4 py-6 space-y-3">
        <div className="flex items-center gap-x-3">
          <div className="flex items-center gap-4">
            <Image
              src={livestreamDetail.author.avatar}
              alt="avt_user"
              width={400}
              height={400}
              className="size-10 rounded-full"
            />
            <div>
              <h1 className="text-14 font-semibold text-white">
                {livestreamDetail.title}
              </h1>
              <p className="text-text-a100 text-xs">
                {truncate(livestreamDetail.username)}
              </p>
            </div>
          </div>
          <Button
            onClick={onToggleFollow}
            variant={`${isFollowing ? 'secondary' : 'bet_yes'}`}
          >
            {isFollowing ? 'Following' : '+ Follow'}
          </Button>
        </div>
        {!isCreate && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statsData.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
          </div>
        )}
        <ContentSection
          title="Description"
          content={livestreamDetail.description}
        />
        <ContentSection
          title="About"
          content={livestreamDetail.about}
          showReadMore
        />
      </div>
    </div>
  );
};

export default Information;
