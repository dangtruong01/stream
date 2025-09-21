export interface LivestreamItem {
  id: number;
  title: string;
  username: string;
  viewers: string;
  volume: string;
  bets: string;
  isLive: boolean;
  thumbnailUrl: string;
  type: string;
  author: LivestreamAuthor;
}

export interface LivestreamAuthor {
  name: string;
  avatar: string;
}

export interface LivestreamStats {
  volume: string;
  volumeChange: string;
  totalBets: string;
  totalBetsChange: string;
  holders: string;
  holdersChange: string;
  betsCreated: string;
  betsCreatedChange: string;
}

export interface LivestreamComment {
  id: number;
  author: LivestreamAuthor;
  content: string;
  time: number; // timestamp
  replies?: LivestreamComment[];
}

export interface LivestreamChat {
  id: number;
  author: LivestreamAuthor;
  message: string;
  time: number; // timestamp
}
export interface LivestreamBet {
  id: number | string;
  eventId?: string;
  author: LivestreamAuthor;
  content: string;
  time: number; // timestamp
  volume: string;
  betsCount: string;
  hasBet?: boolean;
}
export interface LivestreamDetail {
  id: number;
  title: string;
  username: string;
  isLive: boolean;
  viewers: string;
  sourceUrl: string;
  thumbnailUrl: string;
  type: string;
  author: LivestreamAuthor;
  stats: LivestreamStats;
  description: string;
  about: string;
  comments: LivestreamComment[];
  chats: LivestreamChat[];
  bets: LivestreamBet[];
}
