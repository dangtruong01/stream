import { Bookmark, ChevronRight, DicesIcon, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

import Flex from '@/components/common/Flex';
import Typography from '@/components/common/Typography';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { livestreamsList } from '@/mocks/mockListLiveStream';
import { getRandomNumber } from '@/utils/random';

interface ILivestreams {
  isList?: boolean;
}
const Livestreams: React.FC<ILivestreams> = ({ isList }) => {
  const renderOptions = () => {
    if (isList) {
      return (
        <div className="text-text-a100 all-center h-7 gap-x-1">
          <p className="text-12 text-nowrap">Categories:</p>
          <Select>
            <SelectTrigger className="px-2 text-xs py-0.5">
              <SelectValue placeholder="Game esport" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Game esport">Game esport</SelectItem>
              <SelectItem value="Crypto">Crypto</SelectItem>
              <SelectItem value="Sport">Sport</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    }
    return (
      <div className="relative">
        <Flex className="gap-x-1">
          <Link href="/livestream" className="font-semibold flex gap-x-1">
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
    );
  };
  return (
    <div className="pb-15">
      <div className="flex gap-x-1 text-white justify-between">
        <div className="flex items-center gap-x-1 mb-4">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-accents-cyan" />
          </span>
          <p className="font-semibold">Livestream</p>
        </div>
        {renderOptions()}
      </div>
      <div className="grid grid-cols-4 gap-4">
        {(isList ? livestreamsList : livestreamsList.slice(0, 8)).map(
          (item) => (
            <div
              key={item.id}
              className="rounded-lg overflow-hidden cursor-pointer"
            >
              <Link
                href={`/livestream/${item.id}`}
                className="w-full h-[173px] relative"
              >
                <Image
                  src={item.thumbnailUrl}
                  alt={item.thumbnailUrl}
                  width={1000}
                  height={500}
                  className="w-full h-[173px]"
                />
                <div className="absolute top-2 left-2 text-white flex gap-x-2">
                  <div className="bg-text-support-red font-bold py-1 px-2 text-xs rounded-md">
                    LIVE
                  </div>
                  <div className="flex gap-x-1.5 text-xs items-center px-2 font-semibold bg-gray-900/50 backdrop-blur-sm rounded-md">
                    <Users size={12} />
                    <p className="font-semibold">{item.viewers}</p>
                  </div>
                </div>
              </Link>
              <div className="p-3 flex gap-x-3">
                <Image
                  width={36}
                  height={36}
                  alt="img"
                  src={item.author.avatar}
                  className="rounded-full size-9 object-contain"
                />
                <div>
                  <p className="line-clamp-1 text-white font-semibold text-14">
                    {item.title}
                  </p>
                  <p className="text-text-a100 text-[11px]">{item.username}</p>
                  <Flex className="text-text-sublest mt-3">
                    <Badge variant="green">{item.volume}</Badge>
                    <Badge variant="default">
                      <DicesIcon className="size-4 text-text-a100" />
                      <p>{getRandomNumber(4, 569)} Bets</p>
                    </Badge>
                    <Badge variant="default">
                      <Bookmark className="size-4 text-text-a100" />
                    </Badge>
                  </Flex>
                </div>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
};

export default Livestreams;
