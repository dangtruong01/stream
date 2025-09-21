export type TSnapshotTime = '1m' | '30m' | '1h' | '4h' | '1d' | '7d' | '30d';
export type TPriceHistoryParams = {
  start?: string;
  end?: string;
  eventId: string;
  time: TSnapshotTime;
};
export type TPriceEvent = {
  data: TPriceHistoryItem[];
  id: string;
  name: string;
};
export type TPriceHistoryResponse = {
  status: number;
  data: TPriceEvent[];
  meta: Meta;
};

export type TPriceHistoryItem = {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  marketId: string;
  yesPrice?: number;
  noPrice?: number;
  timestamp: number;
  snapshotTime: TSnapshotTime;
};
