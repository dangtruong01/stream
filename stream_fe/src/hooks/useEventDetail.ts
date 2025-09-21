import { useQuery } from '@tanstack/react-query';

import { eventService } from '@/services/event';
import type { TEvent } from '@/services/markets/types';

export const useEventDetail = (id: string | undefined) => {
  return useQuery<TEvent>({
    queryKey: ['list-vote-bet', id],
    queryFn: async () => {
      if (!id) throw new Error('Event ID is required');
      const res = await eventService.getEventDetails(id);
      return res;
    },
    enabled: !!id,
  });
};
