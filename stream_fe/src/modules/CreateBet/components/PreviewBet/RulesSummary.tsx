import { BadgeDollarSign, LockKeyholeIcon, LockOpen } from 'lucide-react';

import Flex from '@/components/common/Flex';
import Stack from '@/components/common/Stack';
import Typography from '@/components/common/Typography';
import type { ICategoryList } from '@/services/categoryService';

import { Separator } from '../../../../components/ui/separator';

interface IRulesSummaryProps {
  desc: string;
  startDate: string;
  startClock: string;
  endDate: string;
  endClock: string;
  category?: ICategoryList[];
}

export default function PreviewBetRulesSummary({
  desc,
  startDate,
  startClock,
  endDate,
  endClock,
  category,
}: Readonly<IRulesSummaryProps>) {
  return (
    <Stack className="gap-0">
      <Typography.Heading tag="h5" size={24} weight="semibold" className="mb-2">
        Rules Summary
      </Typography.Heading>
      <div className="text-wrap">
        <Typography.Text size={15} className="text-text-a100 mb-5">
          {desc}
        </Typography.Text>
      </div>
      <Stack className="border-border-d600 rounded-md border">
        <Flex className="px-4 py-3 border-b border-border-d600 items-start">
          <LockOpen size={16} className="text-text-a100" />
          <Stack>
            <Typography.Text size={15} weight="medium">
              Opened on {startDate}
            </Typography.Text>
            <Typography.Text size={13} className="text-text-a100">
              {startClock} EST
            </Typography.Text>
          </Stack>
        </Flex>
        <Flex className="px-4 py-3 items-start border-b border-border-d600">
          <LockKeyholeIcon size={16} className="text-text-a100" />
          <Stack>
            <Typography.Text size={15} weight="medium">
              Closes by {endDate}
            </Typography.Text>
            <Typography.Text size={13} className="text-text-a100">
              {endClock} EST
            </Typography.Text>
          </Stack>
        </Flex>
        <Flex className="px-4 py-3 border-b border-border-d600 items-start">
          <BadgeDollarSign size={16} className="text-text-a100" />
          <Stack>
            <Typography.Text size={15} weight="medium">
              Projected will payout on --
            </Typography.Text>
            <Typography.Text size={13} className="text-text-a100">
              --
            </Typography.Text>
          </Stack>
        </Flex>
        {category && category?.length > 0 && (
          <Flex className="px-4 py-3">
            <Flex className="flex-wrap">
              <Typography.Text size={13} className="text-text-a100">
                {category && category?.length > 1
                  ? 'Categories: '
                  : 'Category: '}
              </Typography.Text>
              {category?.map((item, index) => (
                <div key={item + index.toString()}>
                  <Typography.Text size={13} className="text-icon-support-blue">
                    {item.name}
                  </Typography.Text>
                  {category.length - 1 !== index && (
                    <Separator orientation="vertical" className="size-1" />
                  )}
                </div>
              ))}
            </Flex>
          </Flex>
        )}
      </Stack>
    </Stack>
  );
}
