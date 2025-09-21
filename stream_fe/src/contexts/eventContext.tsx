'use client';

import type { ReactNode } from 'react';
import React, { createContext, useContext, useMemo, useState } from 'react';

interface EventContextType {
  selectedMarketId: string | null;
  onChangeMarket: (marketId: string) => void;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

interface EventProviderProps {
  children: ReactNode;
}

export const EventProvider: React.FC<EventProviderProps> = ({ children }) => {
  const [selectedMarketId, setSelectedMarketId] = useState<string | null>(null);

  const onChangeMarket = (marketId: string) => {
    setSelectedMarketId(marketId);
  };

  const value = useMemo(
    () => ({ selectedMarketId, onChangeMarket }),
    [selectedMarketId],
  );

  return (
    <EventContext.Provider value={value}>{children}</EventContext.Provider>
  );
};

export const useEventContext = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEventContext must be used within an EventProvider');
  }
  return context;
};
