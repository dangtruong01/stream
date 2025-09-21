import { useQuery } from '@tanstack/react-query';
import type Highcharts from 'highcharts';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { MarketLineChart } from '@/components/charts/MarketLineChart';
import Flex from '@/components/common/Flex';
import IconButton from '@/components/common/IconButton';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { CHART_COLORS } from '@/constants/colors';
import useWindowSize from '@/hooks/common/useWindowSize';
import { useFormattedPriceHistory } from '@/hooks/useFormattedPriceHistory';
import type { TEvent } from '@/services/markets/types';
import { PriceHistoryService } from '@/services/priceHistory';
import {
  getMemoizedTimeRange,
  getTimeChart,
} from '@/utils/getMemoizedTimeRange';

interface ChartEventProps {
  bet: TEvent;
}
type SingleChartData = {
  yes: number[][];
  no: number[][];
};

type MultipleChartData = {
  [eventId: string]: number[][];
};
export const getChartData = (
  betType: 'single' | 'multiple',
  formattedPriceHistory: SingleChartData | MultipleChartData,
): Highcharts.SeriesLineOptions[] => {
  if (betType === 'single') {
    const singleData = formattedPriceHistory as SingleChartData;
    return [
      {
        showInLegend: false,
        name: 'Yes',
        data: singleData.yes,
        type: 'line',
        color: '#32BFC9',
      },
      {
        showInLegend: false,
        name: 'No',
        data: singleData.no,
        type: 'line',
        color: '#4B80FB',
      },
    ];
  }

  const multipleData = formattedPriceHistory as MultipleChartData;

  return Object.entries(multipleData).map(
    ([name, data], index) =>
      ({
        showInLegend: false,
        name,
        data,
        type: 'line',
        color: CHART_COLORS.hex[index % CHART_COLORS.hex.length],
      }) as Highcharts.SeriesLineOptions,
  );
};
const ChartEvent: React.FC<ChartEventProps> = ({ bet }) => {
  const { isMobile } = useWindowSize();
  const betState = useSelector((state: any) => state.bet);
  const [view, setView] = useState<FilterTimes>('1m');

  const [visibilityState, setVisibilityState] = useState<boolean[]>([]);
  const [yesSwitch, setYesSwitch] = useState(true);
  const [noSwitch, setNoSwitch] = useState(true);

  const timeRange = getMemoizedTimeRange(view);
  const time = getTimeChart(view);
  const { data: priceHistoryData } = useQuery({
    queryKey: ['priceHistory', bet.id, view],
    queryFn: () =>
      PriceHistoryService.getPriceHistory({
        start: (timeRange.start / 1000).toFixed(0),
        end: (timeRange.end / 1000).toFixed(0),
        eventId: bet.id,
        time,
      }),
    enabled: !!bet.id,
    refetchInterval: 5000,
  });

  const formattedPriceHistory = useFormattedPriceHistory({
    priceHistoryData,
    bet,
    betState,
  });

  useEffect(() => {
    if (bet.type === 'single') {
      setVisibilityState([yesSwitch, noSwitch]);
    } else {
      const multipleData = formattedPriceHistory as {
        [eventId: string]: number[][];
      };
      const outcomeCount = Object.keys(multipleData).length;
      setVisibilityState(new Array(outcomeCount).fill(true));
    }
  }, [formattedPriceHistory, bet.type, yesSwitch, noSwitch]);

  // FUNCTIONS
  const handleViewChange = (viewTime: FilterTimes) => {
    setView(viewTime);
  };

  const handleYesSwitch = (checked: boolean) => {
    setYesSwitch(checked);
    if (bet.type === 'single') {
      setVisibilityState([checked, noSwitch]);
    }
  };

  const handleNoSwitch = (checked: boolean) => {
    setNoSwitch(checked);
    if (bet.type === 'single') {
      setVisibilityState([yesSwitch, checked]);
    }
  };

  const handleOutcomeToggle = (index: number, checked: boolean) => {
    const newVisibility = [...visibilityState];
    newVisibility[index] = checked;
    setVisibilityState(newVisibility);
  };

  const renderSwitchControls = () => {
    if (bet.type === 'single') {
      return (
        <DropdownMenuGroup className="px-2">
          <Flex className="justify-between py-2">
            <Typography.Text className="">Yes</Typography.Text>
            <Switch checked={yesSwitch} onCheckedChange={handleYesSwitch} />
          </Flex>
          <Flex className="justify-between py-2">
            <Typography.Text>No</Typography.Text>
            <Switch checked={noSwitch} onCheckedChange={handleNoSwitch} />
          </Flex>
        </DropdownMenuGroup>
      );
    }
    const multipleData = formattedPriceHistory as {
      [eventId: string]: number[][];
    };
    return (
      <DropdownMenuGroup className="px-2">
        {Object.entries(multipleData).map(([name], index) => (
          <Flex key={name} className="justify-between py-2">
            <Typography.Text>{name}</Typography.Text>
            <Switch
              checked={visibilityState[index] || false}
              onCheckedChange={(checked) => handleOutcomeToggle(index, checked)}
            />
          </Flex>
        ))}
      </DropdownMenuGroup>
    );
  };

  return (
    <div className="relative">
      <MarketLineChart
        size={isMobile ? 'sm' : 'default'}
        data={getChartData(bet.type, formattedPriceHistory)}
        onTimeChange={handleViewChange}
        visibilityState={visibilityState}
      />

      <div className="lg:absolute lg:bottom-3 right-0 lg:translate-y-[-50%] mb-4 lg:mb-0 flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger className="w-fit">
            <IconButton isRounded>
              <Svg src="/icons/gear.svg" width={20} height={20} />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuLabel>Chart Settings</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {renderSwitchControls()}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default ChartEvent;
