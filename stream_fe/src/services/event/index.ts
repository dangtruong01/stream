import privateAxiosClient from '@/app/configs/httpClient/privateAxiosClient';
import publicAxiosClient from '@/app/configs/httpClient/publicAxiosClient';

import type {
  IFormattedCreateBetParams,
  IMarketParams,
  IMarketTopholdersParams,
  TBetGrid,
  TBetItem,
  TCommentData,
  TCreateBetResponse,
  TCreateCommentData,
  TEvent,
  TOrderBookResponse,
  TTopHolderData,
} from '../markets/types';

const getEventPopular = async (params: PaginationType): Promise<TBetGrid> => {
  const response = await publicAxiosClient.get(`/event/popular`, { params });
  return response.data;
};
const getEvent = async (params: IMarketParams): Promise<TBetGrid> => {
  const response = await publicAxiosClient.get(`/event`, { params });
  return response.data;
};
const createEvent = async (
  params: IFormattedCreateBetParams,
): Promise<TCreateBetResponse> => {
  const response = await privateAxiosClient.post(`/event`, params);
  return response.data;
};
const getSearchEvent = async (params: FilterParams): Promise<TBetItem[]> => {
  const response = await publicAxiosClient.get(`/event/search`, { params });
  return response.data.data;
};

const getEventDetails = async (id: string): Promise<TEvent> => {
  const response = await publicAxiosClient.get(`/event/${id}`);
  return response.data.data;
};

const createComment = async (params: TCreateCommentData): Promise<void> => {
  const response = await privateAxiosClient.post(`/event/comments`, params);
  return response.data.data;
};

const getCommentList = async (marketId: string): Promise<TCommentData> => {
  const response = await publicAxiosClient.get(`/event/comments/${marketId}`);
  return response.data.data;
};

const postLikeComment = async (id: string): Promise<void> => {
  const response = await privateAxiosClient.post(`/event/comments/like/${id}`);
  return response.data.data;
};

const getUserComments = async (userId: string): Promise<TCommentData> => {
  const response = await publicAxiosClient.get(
    `/event/comments/user/${userId}`,
  );
  return response.data.data;
};
const getTopHolders = async (
  params: IMarketTopholdersParams,
): Promise<TTopHolderData[]> => {
  const response = await publicAxiosClient.get(
    `/event/top-holders/${params.marketId}`,
    { params },
  );
  return response.data.data;
};

const getOrderBook = async (marketId: string): Promise<TOrderBookResponse> => {
  const response = await publicAxiosClient.get(`/event/order-book/${marketId}`);

  return response.data;
};

const getMarketResult = async (marketId: string): Promise<string> => {
  const response = await publicAxiosClient.get(`/event/oracle/${marketId}`);
  return response.data.data;
};
export const eventService = {
  getEventPopular,
  getEvent,
  createEvent,
  getSearchEvent,
  getEventDetails,
  createComment,
  getCommentList,
  postLikeComment,
  getUserComments,
  getTopHolders,
  getOrderBook,
  getMarketResult,
};
