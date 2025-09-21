import { ChevronDown, Flame } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { truncate } from '@/utils/truncate';

import { mockHolders, mockNoData } from '../contants';
import type { Holder } from '../type';

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const TabButton = ({ active, onClick, children }: TabButtonProps) => (
  <Button
    onClick={onClick}
    variant={active ? 'stroke_green' : 'terriary'}
    className="py-1"
  >
    {children}
  </Button>
);

const SharesDropdown = () => (
  <div className="relative">
    <button className="flex items-center space-x-1 px-2 py-1 bg-border-d600 border border-gray-600 rounded-lg text-gray-300 hover:bg-gray-800 transition-colors">
      <span className="text-sm">Shares</span>
      <ChevronDown className="w-4 h-4" />
    </button>
  </div>
);

const HolderRow = ({ holder }: { holder: Holder }) => {
  const isHot = holder.avatar === '🔥';

  return (
    <div
      className={`flex items-center justify-between p-2 mt-1 rounded-lg transition-colors ${
        holder.isHighlighted
          ? 'bg-[#FBBD43] bg-opacity-15 border border-yellow-500/20'
          : 'hover:bg-gray-800/30 bg-theme-d800'
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className="size-5 rounded-full bg-gray-700 flex items-center justify-center text-sm">
          {isHot ? (
            <Flame className="w-4 h-4 text-orange-500" />
          ) : (
            <img
              src={holder.avatar}
              alt={holder.displayName || holder.address}
              className="size-5 rounded-full object-cover"
            />
          )}
        </div>
        <span
          className={`font-mono text-sm ${
            holder.isHighlighted ? 'text-accents-yellow' : 'text-text-a100'
          }`}
        >
          {holder.displayName || truncate(holder.address, 15)}
        </span>
      </div>
      <div
        className={`text-right font-mono text-sm font-medium ${
          holder.isHighlighted
            ? 'text-accents-yellow'
            : 'text-alert-success-main'
        }`}
      >
        {holder.shares.toLocaleString()}
      </div>
    </div>
  );
};

export const Holders = () => {
  const [activeTab, setActiveTab] = useState<'yes' | 'no'>('yes');
  const [sortBy, setSortBy] = useState<'shares' | 'address'>('shares');

  const currentData = activeTab === 'yes' ? mockHolders : mockNoData;

  const sortedData = [...currentData].sort((a, b) =>
    sortBy === 'shares'
      ? b.shares - a.shares
      : a.address.localeCompare(b.address),
  );

  return (
    <div className="bg-theme-d700 text-white p-3 rounded-lg mt-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex space-x-3">
          <TabButton
            active={activeTab === 'yes'}
            onClick={() => setActiveTab('yes')}
          >
            Yes holders
          </TabButton>
          <TabButton
            active={activeTab === 'no'}
            onClick={() => setActiveTab('no')}
          >
            No holders
          </TabButton>
        </div>
        <SharesDropdown />
      </div>

      <div className="flex items-center justify-between p-2 bg-border-d600 rounded-lg mb-1">
        <span className="text-xs font-medium text-gray-400 tracking-wide">
          Address
        </span>
        <button
          onClick={() => setSortBy(sortBy === 'shares' ? 'address' : 'shares')}
          className="text-xs font-medium text-gray-400 tracking-wide hover:text-gray-300 transition-colors"
        >
          {sortBy === 'shares' ? 'Shares' : 'Address'}
        </button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {sortedData.length > 0 ? (
          sortedData.map((holder) => (
            <HolderRow key={holder.id} holder={holder} />
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No {activeTab} holders found</p>
          </div>
        )}
      </div>
    </div>
  );
};
