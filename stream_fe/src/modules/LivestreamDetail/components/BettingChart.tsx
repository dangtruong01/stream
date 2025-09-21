import React, { useMemo } from 'react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

// Types
interface ChartDataPoint {
  time: string;
  timestamp: number;
  yes: number;
  no: number;
  yesPercentage: number;
  noPercentage: number;
}

const generateMockData = (): ChartDataPoint[] => {
  const baseTime = new Date('2025-09-08T20:00:00');
  const dataPoints: ChartDataPoint[] = [];

  for (let i = 0; i <= 28; i += 1) {
    const currentTime = new Date(baseTime.getTime() + i * 30 * 60 * 1000);
    const hours = currentTime.getHours().toString().padStart(2, '0');
    const minutes = currentTime.getMinutes().toString().padStart(2, '0');

    let timeLabel = `${hours}:${minutes}`;
    if (hours === '00' && minutes === '00') {
      timeLabel = '9 Sep';
    }

    const baseYesPercentage = 45 + Math.sin(i * 0.3) * 15 + Math.random() * 10;
    const yesPercentage = Math.max(20, Math.min(80, baseYesPercentage));
    const noPercentage = 100 - yesPercentage;

    const totalVotes = 1000 + i * 50 + Math.random() * 200;
    const yesVotes = Math.round((yesPercentage / 100) * totalVotes);
    const noVotes = Math.round((noPercentage / 100) * totalVotes);

    dataPoints.push({
      time: timeLabel,
      timestamp: currentTime.getTime(),
      yes: yesVotes,
      no: noVotes,
      yesPercentage,
      noPercentage,
    });
  }

  return dataPoints;
};

// Custom Tooltip Component
const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload as ChartDataPoint;

  return (
    <div className="bg-theme-d900 border border-border-d600 rounded-lg p-3 shadow-lg">
      <div className="text-gray-300 text-xs mb-2">20:35, 8 Sep 2025</div>
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <div className="size-2 bg-alert-success-main rounded-full" />
          <span className="text-white text-xs">Yes</span>
          <span className="text-alert-success-main font-medium text-xs ml-auto">
            {Math.round(data.yesPercentage)}%
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="size-2 bg-alert-error-main rounded-full" />
          <span className="text-white text-xs">No</span>
          <span className="text-alert-error-main font-medium text-xs ml-auto">
            {Math.round(data.noPercentage)}%
          </span>
        </div>
      </div>
    </div>
  );
};

const BettingChart = () => {
  const timeRange = 'all';
  const mockData = useMemo(() => generateMockData(), []);

  const filteredData = useMemo(() => {
    const now = Date.now();
    const ranges = {
      '1h': 1 * 60 * 60 * 1000,
      '6h': 6 * 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      all: Infinity,
    };

    const cutoffTime = now - ranges[timeRange];
    return mockData.filter((point) => point.timestamp >= cutoffTime);
  }, [mockData, timeRange]);

  return (
    <div className="bg-theme-d700 text-white pt-3 rounded-lg mt-3">
      <div className="h-[187px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={filteredData}
            margin={{ top: 5, right: 25, left: -20, bottom: 0 }}
          >
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
              tickFormatter={(value) => `${value}`}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Yes Line */}
            <Line
              type="monotone"
              dataKey="yesPercentage"
              stroke="#10B981"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: '#10B981',
                strokeWidth: 1,
                stroke: '#065F46',
              }}
            />

            {/* No Line */}
            <Line
              type="monotone"
              dataKey="noPercentage"
              stroke="#EF4444"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: '#EF4444',
                strokeWidth: 1,
                stroke: '#7F1D1D',
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export { BettingChart };
export default BettingChart;
