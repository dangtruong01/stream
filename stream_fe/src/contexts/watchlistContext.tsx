import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import React, { createContext, useContext, useMemo } from 'react';
import { useSelector } from 'react-redux';

import { UserService } from '@/services/userService';
import { selectProfile } from '@/store/profileSlice';
import type { IWatchlist } from '@/types/watchlist';

export interface WatchlistContextType {
  watchlistData: IWatchlist[];
  addWatchlist: (eventId: string) => void;
  deleteWatchlist: (eventId: string) => void;
}

const WatchListContext = createContext<WatchlistContextType | undefined>(
  undefined,
);

export const WatchListProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const queryClient = useQueryClient();
  const { isLoggedIn } = useSelector(selectProfile);

  const { data } = useInfiniteQuery({
    queryKey: ['watchlist'],
    queryFn: ({ pageParam = 1 }) =>
      UserService.getWatchlists({
        page: pageParam,
        limit: 12,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.meta && lastPage.meta.itemCount < 12) {
        return undefined;
      }
      return pages.length + 1;
    },
    enabled: isLoggedIn,
  });

  const addMutation = useMutation({
    mutationFn: UserService.addWatchlists,
    onSuccess: () => {
      queryClient.refetchQueries({
        queryKey: ['watchlist'],
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: UserService.deleteWatchlists,
    onSuccess: () => {
      queryClient.refetchQueries({
        queryKey: ['watchlist'],
      });
    },
  });

  const addWatchlist = (eventId: string) => {
    addMutation.mutate(eventId);
  };

  const deleteWatchlist = (eventId: string) => {
    removeMutation.mutate(eventId);
  };

  const watchlistData = data?.pages?.flatMap((page) => page.items) || [];
  const value = useMemo(
    () => ({
      watchlistData,
      addWatchlist,
      deleteWatchlist,
    }),
    [watchlistData, addWatchlist, deleteWatchlist],
  );
  return (
    <WatchListContext.Provider value={value}>
      {children}
    </WatchListContext.Provider>
  );
};

export const useWatchList = (): WatchlistContextType => {
  const context = useContext(WatchListContext);
  if (!context) {
    throw new Error('useWatchList must be used within a WatchListProvider');
  }
  return context;
};
