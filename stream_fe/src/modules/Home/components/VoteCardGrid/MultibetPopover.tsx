'use client';

import { useState } from 'react';
import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';

import Flex from '@/components/common/Flex';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { TBetItem } from '@/services/markets/types';
import { handleBignumber } from '@/utils/handleBignumber';

interface BetItemProps {
  bet: TBetItem;
}
const BetItem: React.FC<BetItemProps> = ({ bet }) => {
  return (
    <div className="flex items-center gap-x-2">
      <Avatar size="sm" isRounded>
        <AvatarImage
          src={bet.image ? bet.image : '/images/placeHolderIMG.png'}
        />
        <AvatarFallback />
      </Avatar>
      <div className="text-left">
        <Typography.Text size={13} className="text-white mb-[2px]">
          {bet.name}
        </Typography.Text>
        <Flex className="gap-x-1">
          <div style={{ width: 12, height: 12 }}>
            <CircularProgressbar
              value={
                Number(handleBignumber.divideDecimal(bet.yesPrice || 0)) || 0
              }
              styles={buildStyles({
                pathColor: `#5CD89B`,
              })}
            />
          </div>
          <Typography.Text
            size={12}
            className="!text-alert-success-main mr-1 flex gap-x-1"
          >
            <p className="font-semibold">
              {Number(handleBignumber.divideDecimal(bet.yesPrice || 0))}%
            </p>
            <p className="text-text-a50">Chances</p>
          </Typography.Text>
        </Flex>
      </div>
    </div>
  );
};
interface IMultibetPopoverProps {
  marketsData: TBetItem[];
}
const MultibetPopover: React.FC<IMultibetPopoverProps> = ({ marketsData }) => {
  const [open, setOpen] = useState<boolean>(false);
  const [value, setValue] = useState('');
  const bet = marketsData.find((item) => item.name === value) || marketsData[0];

  return (
    <div className="my-4 relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild onClick={(e) => e.stopPropagation()}>
          <button
            role="combobox"
            aria-expanded={open}
            aria-controls="bet-options"
            aria-label="Select bet"
            className="w-full justify-between flex border rounded-md border-shader-s500 p-2 items-center"
          >
            {value || marketsData.length > 0 ? (
              <BetItem bet={bet} />
            ) : (
              'No Bets Available'
            )}
            <Svg
              src="/icons/chevron_right.svg"
              className="rotate-90 text-icon-subtle"
            />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[--radix-popover-trigger-width] max-h-[--radix-popover-content-available-height] p-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Command>
            <CommandList>
              <CommandGroup className="bg-shader-s600">
                {marketsData.map((item) => (
                  <CommandItem
                    key={item.name}
                    value={item.name}
                    onSelect={(currentValue) => {
                      setValue(currentValue === value ? '' : currentValue);
                      setOpen(false);
                    }}
                    className="p-1 rounded-lg gap-x-2"
                  >
                    <BetItem bet={item} />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default MultibetPopover;
