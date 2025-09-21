import { format } from 'date-fns';

import Flex from '@/components/common/Flex';
import Stack from '@/components/common/Stack';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Separator } from '@/components/ui/separator';
import { toEST } from '@/utils/toEST';

interface IRulesSummaryProps {
  desc: string;
  openOn?: number;
  closeOn?: number;
  payoutOn?: number;
  category?: string[];
}

export default function MarketsRulesSummary({
  desc,
  openOn,
  closeOn,
  payoutOn,
  category,
}: Readonly<IRulesSummaryProps>) {
  return (
    <div>
      <Stack className="gap-0">
        <Typography.Heading
          tag="h5"
          size={24}
          weight="semibold"
          className="mb-2"
        >
          Rules Summary
        </Typography.Heading>
        <Typography.Text size={15} className="text-text-a100 mb-5">
          {desc}
        </Typography.Text>
        <Stack className="border-border-d600 rounded-md border">
          <Flex className="px-4 py-3 border-b border-border-d600 items-start">
            <Svg src="/icons/lock_open.svg" />
            <Stack>
              <Typography.Text size={15} weight="medium">
                Opened on{' '}
                {openOn
                  ? format(toEST(new Date(openOn * 1000)), 'MMM dd, yyyy')
                  : ''}
              </Typography.Text>
              <Typography.Text size={13} className="text-text-a100">
                {openOn
                  ? format(toEST(new Date(openOn * 1000)), 'HH:mm aa')
                  : ''}{' '}
                EST
              </Typography.Text>
            </Stack>
          </Flex>
          <Flex className="px-4 py-3 items-start border-b border-border-d600">
            <Svg src="/icons/lock_outline.svg" />
            <Stack>
              <Typography.Text size={15} weight="medium">
                Closes by{' '}
                {closeOn
                  ? format(toEST(new Date(closeOn * 1000)), 'MMM dd, yyyy')
                  : ''}
              </Typography.Text>
              <Typography.Text size={13} className="text-text-a100">
                {closeOn
                  ? format(toEST(new Date(closeOn * 1000)), 'HH:mm aa')
                  : ''}{' '}
                EST
              </Typography.Text>
            </Stack>
          </Flex>
          <Flex className="px-4 py-3 border-b border-border-d600 items-start">
            <Svg src="/icons/attach_money.svg" />
            <Stack>
              <Typography.Text size={15} weight="medium">
                Projected payout on{' '}
                {payoutOn
                  ? format(toEST(new Date(payoutOn * 1000)), 'MMM dd, yyyy')
                  : ''}
              </Typography.Text>
              <Typography.Text size={13} className="text-text-a100">
                {payoutOn
                  ? format(toEST(new Date(payoutOn * 1000)), 'HH:mm aa')
                  : ''}{' '}
                EST
              </Typography.Text>
            </Stack>
          </Flex>

          {category && category?.length > 0 && (
            <Flex className="px-4 py-3">
              <Flex>
                <Typography.Text size={13} className="text-text-a100">
                  {category && category?.length > 1
                    ? 'Categories: '
                    : 'Category: '}
                </Typography.Text>
                {category?.map((item, index) => (
                  <Flex key={item + index.toString()}>
                    <Typography.Text
                      size={13}
                      className="text-icon-support-blue"
                    >
                      {item}
                    </Typography.Text>
                    {category.length - 1 !== index && (
                      <Separator orientation="vertical" className="size-1" />
                    )}
                  </Flex>
                ))}
              </Flex>
            </Flex>
          )}
        </Stack>
      </Stack>
    </div>
  );
}
