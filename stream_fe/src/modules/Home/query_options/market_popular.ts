import { queryOptions } from '@tanstack/react-query';

import { eventService } from '@/services/event';

export const marketPopularOptions = queryOptions({
  queryKey: ['marketPopular'],
  queryFn: async () => {
    const result = await eventService.getEventPopular({
      page: 1,
      limit: 10,
    });
    return result;
  },
});
