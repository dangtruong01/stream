import type { IFormattedCreateBetParams } from '@/services/markets/types';

export interface IWatchlist extends BaseEntity {
  userId: string;
  eventId: string;
  event: IFormattedCreateBetParams;
}
export interface IWatchlistRespone extends BaseEntity {
  items: IWatchlist[];
  meta: Meta;
}
