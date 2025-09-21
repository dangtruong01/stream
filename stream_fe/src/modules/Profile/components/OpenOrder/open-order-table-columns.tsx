'use client';

import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';

import { CustomAvatar } from '@/components/common/CustomAvatar';
import Flex from '@/components/common/Flex';
import { FormatNumber } from '@/components/common/FormatNumber';
import Stack from '@/components/common/Stack';
import Typography from '@/components/common/Typography';
import { Button } from '@/components/ui/button';
import type { IActivityItem } from '@/types/table';
import { handleBignumber } from '@/utils/handleBignumber';

import { CancelOrderCell } from './CancelButton';

export const columns: ColumnDef<IActivityItem>[] = [
  {
    accessorKey: 'market',
    header: () => {
      return <div className="flex justify-end py-2 text-left">Market</div>;
    },
    size: 260,

    cell: ({ row }) => {
      const { outcome } = row.original;
      const { image } = outcome.market;

      return (
        <Link href={`/markets/${outcome.market.eventId}`}>
          <Flex>
            <CustomAvatar src={image} size="md" isRounded={false} />

            <Typography.Text size={14} weight="medium">
              {outcome.market.name}
            </Typography.Text>
          </Flex>
        </Link>
      );
    },
  },
  {
    accessorKey: 'type',
    header: () => {
      return (
        <div className="flex justify-end py-2 text-left w-full text-text-a100">
          Type
        </div>
      );
    },
    size: 60,
    cell: ({ row }) => {
      const { side } = row.original;
      return (
        <Flex className="w-full justify-center text-text-a100">
          {side === 'Bid' ? 'Buy' : 'Sell'}
        </Flex>
      );
    },
  },
  {
    accessorKey: 'Outcome',
    header: () => {
      return (
        <div className="flex justify-center py-2 text-left w-full">Outcome</div>
      );
    },
    size: 80,
    cell: ({ row }) => {
      const { outcome } = row.original;
      return (
        <Flex className="w-full justify-center">
          <Button
            variant={outcome.type === 'Yes' ? 'bet_yes' : 'bet_no'}
            className="pointer-events-none py-1 px-[6px] text-[13px] font-medium"
          >
            {outcome.type}
          </Button>
        </Flex>
      );
    },
  },
  {
    accessorKey: 'Price',
    header: () => {
      return (
        <div className="flex justify-end py-2 text-left w-full">Price</div>
      );
    },
    size: 72,
    cell: ({ row }) => {
      const { price } = row.original;
      return (
        <Flex className="flex justify-center gap-1 w-full text-text-a100">
          <FormatNumber number={handleBignumber.divideDecimal(price)} />¢
        </Flex>
      );
    },
  },
  {
    accessorKey: 'Filled',
    header: () => {
      return (
        <div className="flex justify-end py-2 text-left w-full text-text-a100">
          Filled
        </div>
      );
    },
    size: 72,
    cell: ({ row }) => {
      const { fullfilled, amount } = row.original;
      return (
        <Flex className="flex justify-center gap-1 w-full text-text-a100">
          {fullfilled}/{amount}
        </Flex>
      );
    },
  },
  {
    accessorKey: 'Total',
    header: () => {
      return (
        <div className="flex justify-end py-2 text-left w-full ">Total</div>
      );
    },
    size: 93,
    cell: ({ row }) => {
      const { price, fullfilled } = row.original;
      return (
        <Stack className="flex items-end text-left gap-1 w-full">
          <Typography.Text size={14} weight="medium" className="flex">
            <FormatNumber
              number={+fullfilled * +handleBignumber.divideDecimal(price, 6)}
            />
            $
          </Typography.Text>
        </Stack>
      );
    },
  },
  {
    accessorKey: 'Expiration',
    header: () => {
      return (
        <div className="flex justify-end py-2 text-left w-full">Expiration</div>
      );
    },
    size: 93,
    cell: () => {
      return (
        <Stack className="items-center w-full text-text-a100  ">
          <p>Wating...</p>
        </Stack>
      );
    },
  },
  {
    accessorKey: 'cancel',
    header: () => {
      return <div />;
    },
    size: 60,
    cell: ({ row }) => <CancelOrderCell id={row.original.id} />,
  },
];
