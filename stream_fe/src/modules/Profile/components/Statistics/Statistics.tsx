import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';
import { useSelector } from 'react-redux';

import Flex from '@/components/common/Flex';
import { FormatNumber } from '@/components/common/FormatNumber';
import Stack from '@/components/common/Stack';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Separator } from '@/components/ui/separator';
import { Tooltip } from '@/components/ui/tooltip';
import { USDC_DECIMALS } from '@/constants';
import { selectProfile } from '@/store/profileSlice';
import { handleBignumber } from '@/utils/handleBignumber';

const Statistics = () => {
  const { profile } = useSelector(selectProfile);
  const getColorText = (pnl: number) => {
    if (Number(pnl) > 0) {
      return 'text-text-support-green';
    }
    if (Number(pnl) < 0) {
      return 'text-text-support-red';
    }
    return 'text-text';
  };
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-y-3 p-6 bg-theme-d800 dark:border dark:border-[#313133] rounded-lg">
      <li className="flex justify-between">
        <Stack className="gap-1">
          <Typography.Text size={13} weight="medium" className="text-text-a100">
            Positions value
          </Typography.Text>
          <Typography.Heading
            size={20}
            weight="semibold"
            className="text-text flex"
          >
            $
            <FormatNumber
              className="truncate max-w-[170px]"
              number={handleBignumber.divideDecimal(
                profile?.positionsValue || 0,
                6,
              )}
            />
          </Typography.Heading>
        </Stack>
        <Separator orientation="vertical" />
      </li>
      <li className="flex justify-between">
        <Stack className="gap-1">
          <Typography.Text
            size={13}
            weight="medium"
            className="text-text-a100 flex"
          >
            Profit/ loss
          </Typography.Text>
          <Typography.Heading
            size={20}
            weight="semibold"
            className={`flex ${getColorText(Number(profile?.pnl))}`}
          >
            $
            <FormatNumber
              className={`truncate max-w-[170px] `}
              number={
                handleBignumber.divideDecimal(
                  Math.abs(Number(profile?.pnl)),
                  USDC_DECIMALS,
                ) || 0
              }
            />
          </Typography.Heading>
        </Stack>
        <Separator orientation="vertical" className="hidden-mobile" />
      </li>
      <li className="col-span-2 hidden-PC">
        <Separator />
      </li>
      <li className="flex justify-between">
        <Stack className="gap-1">
          <Typography.Text
            size={13}
            weight="medium"
            className="text-text-a100 flex"
          >
            Volume traded
          </Typography.Text>
          <Typography.Heading
            size={20}
            weight="semibold"
            className={`text-text flex ${getColorText(Number(profile?.volume))}`}
          >
            $
            <FormatNumber
              className="truncate max-w-[170px]"
              number={
                handleBignumber.divideDecimal(
                  Math.abs(Number(profile?.volume)),
                  USDC_DECIMALS,
                ) || 0
              }
            />
          </Typography.Heading>
        </Stack>
        <Separator orientation="vertical" />
      </li>
      <li>
        <Flex className="justify-between">
          <Stack className="gap-1">
            <Flex>
              <Typography.Text
                size={13}
                weight="medium"
                className="text-text-a100"
              >
                Win rate
              </Typography.Text>
              <Tooltip content="This is your win rate based on your recent performance.">
                <div>
                  <Svg
                    src="/icons/info_outline.svg"
                    className="text-icon-subtle"
                  />
                </div>
              </Tooltip>
            </Flex>
            <Typography.Heading
              size={20}
              weight="semibold"
              className="text-text"
            >
              {profile?.winRate}/100
            </Typography.Heading>
          </Stack>
          <Tooltip content="Total win bet / Total bet">
            <div style={{ width: 43, height: 43 }}>
              <CircularProgressbar
                value={profile?.winRate || 0}
                styles={buildStyles({
                  pathColor:
                    Number(profile?.winRate) < 0 ? '#EB201E' : '#3DA003',
                  textColor:
                    Number(profile?.winRate) < 0 ? '#EB201E' : '#3DA003',
                  textSize: '24px',
                })}
                text={`${profile?.winRate?.toString()}%`}
              />
            </div>
          </Tooltip>
        </Flex>
      </li>
    </ul>
  );
};

export default Statistics;
