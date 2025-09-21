import { size, truncate } from 'lodash';
import { ArrowRight, Book, Dices, Ticket } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useAccount } from 'wagmi';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { defaultImg } from '@/constants/defaultImg';
import { CONSTANT_ROUTES } from '@/constants/navList';
import {
  livestreamDetailMock,
  livestreamDetailMockLive2,
} from '@/mocks/mockLivestreamDetail';
import { selectProfile } from '@/store/profileSlice';
import { useCreateBetStore } from '@/store/useCreateBetStore';
import type { LivestreamBet } from '@/types/livestream';
import { formatNumber } from '@/utils/formatNumber';
import { handleBignumber } from '@/utils/handleBignumber';

import BetItem from './BetItem';
import CreateBetDialog from './CreateBetDialog';

interface IBetCard {
  bet: LivestreamBet;
}
const formatTimeAgo = (timestamp: number) => {
  const minutes = Math.floor((Date.now() - timestamp) / (1000 * 60));
  return `${minutes} minutes ago`;
};
const BetCard: React.FC<IBetCard> = ({ bet }) => (
  <div className="bg-theme-d700 p-3 rounded-lg space-y-2 cursor-pointer">
    <div className="flex items-start gap-3">
      <Avatar className="w-10 h-10">
        <AvatarImage src={bet.author.avatar} />
        <AvatarFallback className="bg-blue-600">
          {bet.author.name[0]}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2 justify-between">
          <div>
            <p className="text-white font-medium text-[12px]">
              @{truncate(bet.author.name)}
            </p>
            <p className="text-gray-400 text-[10px]">
              {formatTimeAgo(bet.time)}
            </p>
          </div>
          {bet.hasBet && (
            <Badge variant="green">
              <Ticket />
              Has bet
            </Badge>
          )}
        </div>
      </div>
    </div>
    <p className="text-white text-base  leading-relaxed font-semibold">
      {bet.content}
    </p>

    <div className="flex items-center gap-4">
      <Badge variant="yellow" className="flex items-center gap-1">
        🔥
        <span className="text-orange-400 font-medium">
          $
          {formatNumber.formatToUnit(
            handleBignumber.divideDecimal(bet.volume, 6),
          )}{' '}
          Vol
        </span>
      </Badge>
      <Badge variant="default" className="flex items-center gap-1">
        <Dices size={16} className="text-primary-a500" />
        <span className="text-gray-400">{bet.betsCount}</span>
      </Badge>
    </div>

    <div className="flex gap-x-0.5 items-center text-primary-a500 mt-2">
      <p className="text-primary-a500 text-xs text-shadow-xs">Bet now</p>
      <ArrowRight size={16} />
    </div>
  </div>
);
const Bets = () => {
  const [selectedBet, setSelectedBet] = useState<LivestreamBet | null>();
  const bets = useCreateBetStore((s) => s.createBetData);
  const { profile } = useSelector(selectProfile);
  const account = useAccount();
  const params = useParams<{ id: string }>();
  const betData = useMemo(() => {
    if (params.id === '1') {
      if (size(bets) === 0) {
        return [];
      }
      return bets.map((bet) => ({
        ...bet,
        volume: '0',
        betsCount: '0 Bets',
        content: bet.name,
        hasBet: false,
        author: {
          name: account.address || profile?.username || profile.address,
          avatar: profile?.avatar || defaultImg,
        },
        time: Date.now() - 1000 * 60,
        id: '01994e74-6001-7117-bf9b-2e1054fbc76f',
        eventId: '01994e74-6000-7117-bf9b-27e70122b033',
      }));
    }
    if (params.id === '2') {
      return livestreamDetailMockLive2.bets;
    }
    return livestreamDetailMock.bets;
  }, [params, bets, account, profile]) as LivestreamBet[];

  const onSelectBet = (bet: LivestreamBet | null) => {
    setSelectedBet(bet);
  };
  if (selectedBet) {
    return <BetItem bet={selectedBet} onSelectBet={onSelectBet} />;
  }
  return (
    <div className=" bg-theme-d900 text-text-a100">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-[13px] font-bold text-white">
              Total {size(betData)} bets
            </h1>
            <div className="text-text-a100 all-center h-7 gap-x-1">
              <p className="text-12 text-nowrap">Sort by:</p>
              <Select>
                <SelectTrigger className="px-2 text-xs py-0.5">
                  <SelectValue placeholder="Volume" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Volume">Volume</SelectItem>
                  <SelectItem value="Name">Name</SelectItem>
                  <SelectItem value="Latest">Latest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {size(betData) > 0 && (
          <div className="space-y-3">
            {betData.map((bet, index) => (
              <div key={index} onClick={() => setSelectedBet(bet)}>
                <BetCard bet={bet} />
              </div>
            ))}
          </div>
        )}

        {params.id === '1' && (
          <div className="flex gap-4 mt-8 sticky bottom-6">
            <div className="basis-2/3">
              <CreateBetDialog />
            </div>
            <Link href={CONSTANT_ROUTES.CREATE_BET} className="basis-1/3">
              <Button variant="stroke_green">
                <Book className="w-5 h-5 mr-2" />
                My Bet
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bets;
