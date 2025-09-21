import type { Holder } from './type';

export const mockHolders: Holder[] = [
  {
    id: '1',
    address: '@mohamedxx',
    shares: 1657098,
    avatar: 'https://i.pravatar.cc/150?img=5',
    isHighlighted: true,
    displayName: '@mohamedxx',
  },
  {
    id: '2',
    address: 'b2ebld',
    shares: 450003,
    avatar: 'https://i.pravatar.cc/150?img=15',
  },
  {
    id: '3',
    address: 'b2ebld',
    shares: 450003,
    avatar: 'https://i.pravatar.cc/150?img=3',
  },
  {
    id: '4',
    address: 'b2ebld',
    shares: 450003,
    avatar: 'https://i.pravatar.cc/150?img=8',
  },
  {
    id: '5',
    address: 'b2ebld',
    shares: 450003,
    avatar: 'https://i.pravatar.cc/150?img=1',
  },
];

export const mockNoData: Holder[] = [
  {
    id: '1',
    address: '0xAbC1234567890DefABC1234567890defABC12345',
    shares: 0,
    avatar: 'https://i.pravatar.cc/150?img=11',
    isHighlighted: true,
    displayName: '0xAbC1...2345',
  },
  {
    id: '2',
    address: '0x4567890DefABC1234567890defABC1234567890D',
    shares: 230,
    avatar: 'https://i.pravatar.cc/150?img=12',
  },
  {
    id: '3',
    address: '0x7890DefABC1234567890defABC1234567890defA',
    shares: 20,
    avatar: 'https://i.pravatar.cc/150?img=13',
  },
  {
    id: '4',
    address: '0x90DefABC1234567890defABC1234567890defABC',
    shares: 98,
    avatar: 'https://i.pravatar.cc/150?img=14',
  },
  {
    id: '5',
    address: '0xDefABC1234567890defABC1234567890defABC12',
    shares: 7,
    avatar: 'https://i.pravatar.cc/150?img=15',
  },
];
