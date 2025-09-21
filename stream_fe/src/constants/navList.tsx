import { BookMarked, Dices, LineChart, Power, User } from 'lucide-react';

import configs from '@/configs';

export const navList = [
  {
    name: 'Explorer',
    icon: '/icons/Market.svg',
    href: '/',
  },
  {
    name: 'Livestream',
    icon: '/icons/timeline.svg',
    href: '/livestream',
  },
  {
    name: 'Activity',
    icon: '/icons/timeline.svg',
    href: '/activity',
  },
  {
    name: 'Leaderboard',
    icon: '/icons/bar_chart.svg',
    href: '/leaderboard',
  },
];
export const sections = [
  {
    label: 'Top Page',
    id: '/',
  },
  {
    label: 'Rule Summary',
    id: 'rule-summary',
  },
  {
    label: 'About',
    id: 'about',
  },
  {
    label: 'Related Markets',
    id: 'relate-market',
  },
  {
    label: 'Idea',
    id: 'idea',
  },
];
export const menuListLogin = (onDisconnect: () => void) => [
  {
    slug: 'profile',
    title: 'Account',
    icon: <User className="text-white size-4" />,
  },
  {
    slug: 'profile?tab=bets_created',
    title: 'My Bets',
    icon: <Dices className="text-white size-4" />,
  },
  {
    slug: 'profile?tab=watchlist',
    title: 'Watchlist',
    icon: <BookMarked className="text-white size-4" />,
  },
  {
    slug: 'leaderboard',
    title: 'Leaderboard',
    icon: <LineChart className="text-white size-4" />,
  },
  {
    slug: 'profile?tab=activity',
    title: 'My Activity',
    icon: <Dices className="text-white size-4" />,
  },
  {
    slug: 'theme',
    title: 'Theme',
    icon: <Dices className="text-white size-4" />,
    close: true,
  },
  {
    slug: 'disconnect',
    title: 'Disconnect',
    icon: <Power className="text-white size-4" />,
    onClick: onDisconnect,
  },
];

export const CONSTANT_ROUTES = {
  HOME: '/',
  MARKETS: '/markets',
  CREATE_BET: '/profile?tab=bets_created',
  PROFILE: '/profile',
  WATCHLIST: '/profile?tab=watchlist',
  LEADERBOARD: '/leaderboard',
  ACTIVITY: '/profile?tab=activity',
};
export const URL_SCAN = `https://suiscan.xyz/${configs.network}/`;
