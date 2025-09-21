import type { BetOutcomeType, EBetStatusOption } from '@/enums/bet-status';
import type { TEventType } from '@/types/common';
import type { ProfileTypes } from '@/types/profile';

import type { ICategoryList } from '../categoryService';

export type TCreateBetData = {
  image?: string;
  name: string;
  description?: string;
  collateralToken: string;
  conditions: string;
  startTime: number;
  endTime: number;
  category?: string[];
  betType?: string;
  markets: IOutcomeData[];
  sources?: ISourceData[];
};
export type IMarketParams = {
  name?: string;
  user?: string;
  category?: string;
} & PaginationType;
export type IOutcomeData = {
  name: string;
  condition: string;
  image?: string;
};
export type IMarketTopholdersParams = {
  marketId?: string;
} & PaginationType;
export type ISourceData = {
  title: string;
  url: string;
};

export type TCrateBetFormData = {
  startDate: Date;
  startClock: Date;
  endDate: Date;
  endClock: Date;
} & TCreateBetData;

export interface IFormattedCreateBetData
  extends Omit<TCrateBetFormData, 'category'> {
  category?: ICategoryList[];
}
export interface IFormattedCreateBetParams
  extends Omit<TCrateBetFormData, 'category'> {
  category?: string[];
  userId?: string;
  type: TEventType;
  volume?: string;
  eventId?: string;
}
export type TCreateBetResponseData = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  name: string;
  description: string;
  startTime: number;
  endTime: number;
  isActive: boolean;
  collateralToken: string;
  conditions_str: string;
};

export type TCreateBetResponse = {
  statusCode: number;
  data: TCreateBetResponseData;
};

export type TOutcome = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  marketId: string;
  type: string;
  askPrice: string;
  bidPrice: string;
  askLiquidity: string;
  bidLiquidity: string;
  lastPrice: string;
  currentPrice: string;
};

export type TBetItem = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  name: string;
  description: string;
  image?: string;
  startTime: number;
  endTime: number;
  isActive: boolean;
  collateralToken: string;
  payoutTime: number;
  category: string[];
  conditions_str: string;
  status: string;
  outcomes: TOutcome[];
  onchainId: string;
  transactionHash: string;
  sources?: ISourceData[];
  volume: string;
  tradeCount: string;
  percentage: string;
  yesPrice?: string;
  noPrice?: string;
  lastYesPrice?: string;
  lastNoPrice?: string;
};
export type TBetGirdItem = {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  name: string;
  description: string;
  image: string;
  userId: string;
  startTime: number;
  endTime: number;
  payoutTime: number;
  isActive: boolean;
  collateralToken: string;
  category: string[];
  conditions_str: string;
  sources: ISourceData[];
  transactionHash: string | null;
  volume: string;
  yesPrice?: string;
  noPrice?: string;
  lastYesPrice?: string;
  lastNoPrice?: string;
  tradeCount: string;
  type?: TEventType;
};
export type TBetDetails = {
  items: TBetGirdItem[];
  meta: Meta;
};

export type TBetGrid = {
  statusCode: number;
  data: TBetDetails;
  meta: Meta;
};
export type TEvent = {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  name: string;
  description: string;
  image: string;
  userId: string;
  startTime: number;
  endTime: number;
  payoutTime: number;
  isActive: boolean;
  collateralToken: string;
  category: string[];
  conditions_str: string;
  markets: TBetItem[];
  sources: ISourceData[];
  transactionHash: string | null;
  volume: string;
  tradeCount: string;
  type: TEventType;
};
export type TEventDetails = {
  data: TEvent[];
  meta: Meta;
};
export type TCreateCommentData = {
  eventId: string;
  content: string;
  parentCommentId: string | null;
};

export type TCommentList = {
  statusCode: number;
  data: TComment[];
  meta: Meta;
};

export type TgetCommentListService = {
  marketId: string;
};
export type TTopHolderItem = {
  balance: string;
  outcomeId: string;
  user: ProfileTypes;
  userId: string;
} & BaseEntity;
export type TTopHolderData = {
  outcome: TOutcome;
  topHolders: {
    items: TTopHolderItem[];
  };
};
export type TCommentData = {
  items: TComment[];
  meta: Meta;
};
export type TComment = {
  id: string;
  username?: string;
  userId: string;
  eventId: string;
  avatar?: string;
  timestamp: string;
  content: string;
  replies?: TComment[];
  likes?: number;
  likedBy?: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  parentComment: TComment | null;
};

export type TOrderBookResponse = {
  statusCode: number;
  data: TOrderBook;
  meta: Meta;
};

export type TSideType = 'bidYes' | 'bidNo' | 'askYes' | 'askNo';

export type TOrderBook = {
  bidYes: TOrderBookRow[];
  bidNo: TOrderBookRow[];
  askYes: TOrderBookRow[];
  askNo: TOrderBookRow[];
};

export type TOrderBookRow = {
  side: EBetStatusOption.ASK | EBetStatusOption.BID;
  type: BetOutcomeType.YES | BetOutcomeType.NO;
  price?: string;
  liquidity: string;
  total?: number | string;
};

export type TMarketPosition = {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  outcomeId: string;
  userId: string;
  balance: string;
  avgPrice: string;
  outcome: TOutcome;
}[];
