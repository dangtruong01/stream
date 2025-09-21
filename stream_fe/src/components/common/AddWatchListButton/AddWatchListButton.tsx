import { useSelector } from 'react-redux';

import ConnectButton from '@/components/connectWallet/ConnectButton';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { useWatchList } from '@/contexts/watchlistContext';
import { cn } from '@/lib/utils';
import type { TEvent } from '@/services/markets/types';
import { selectProfile } from '@/store/profileSlice';

import Svg from '../Svg';
import Typography from '../Typography';

const AddWatchListButton = ({
  bet,
  showIcon = true,
  showText = true,
  size = 14,
  ...props
}: {
  bet: TEvent;
  showIcon?: boolean;
  showText?: boolean;
  size?: number;
}) => {
  const { isLoggedIn } = useSelector(selectProfile);
  const { watchlistData, addWatchlist, deleteWatchlist } = useWatchList();

  const isInCart = !!watchlistData?.find((i) => i.eventId === bet?.id);
  if (!isLoggedIn) {
    return (
      <div>
        {showIcon && (
          <ConnectButton
            icon="bookmark.svg"
            content=""
            sizeIcon={24}
            variant="ghost"
          />
        )}
        {showText && (
          <ConnectButton
            icon="bookmark.svg"
            content="Add to watchlist"
            className="w-fit h-fit px-0 text-text-sublest text-[12px] font-normal gap-0.5"
            classNameIcon="-mr-1"
            sizeIcon={size}
            variant="ghost"
          />
        )}
      </div>
    );
  }

  if (isInCart) {
    return (
      <Tooltip
        content="Remove from watchlist"
        className={cn(showText && 'hidden')}
      >
        <Button
          variant="ghost"
          className="gap-0.5 p-1"
          onClick={(e) => {
            e.stopPropagation();
            deleteWatchlist(bet.id);
          }}
          {...props}
        >
          {showIcon && (
            <Svg src="/icons/bookmark.svg" width={size} height={size} />
          )}
          {showText && (
            <Typography.Text size={12} className="text-text-sublest">
              Remove from WL
            </Typography.Text>
          )}
        </Button>
      </Tooltip>
    );
  }
  return (
    <Tooltip content="Add to watchlist" className={cn(showText && 'hidden')}>
      <Button
        variant="ghost"
        className="gap-0.5 p-1"
        onClick={(e) => {
          e.stopPropagation();
          addWatchlist(bet.id);
        }}
        {...props}
      >
        {showIcon && (
          <Svg src="/icons/bookmark.svg" width={size} height={size} />
        )}
        {showText && (
          <Typography.Text size={12} className="text-text-sublest">
            Add to watchlist
          </Typography.Text>
        )}
      </Button>
    </Tooltip>
  );
};

export default AddWatchListButton;
