import type { LivestreamDetail } from '@/types/livestream';

export const livestreamDetailMock: LivestreamDetail = {
  id: 1,
  title: 'Play League of Legends',
  username: '0x3e63...bb12a',
  isLive: true,
  viewers: '36.5K',
  sourceUrl: '/video/stream1.mp4',
  thumbnailUrl:
    'https://static-cdn.jtvnw.net/previews-ttv/live_user_unter-440x248.jpg',
  type: 'Gaming',
  author: {
    name: 'Faker',
    avatar: 'https://i.pravatar.cc/150?img=11',
  },
  stats: {
    volume: '$102.5k',
    volumeChange: '+15%',
    totalBets: '42,521',
    totalBetsChange: '+1.3%',
    holders: '5,043',
    holdersChange: '-15%',
    betsCreated: '301',
    betsCreatedChange: '+7.2%',
  },
  description:
    'Faker is streaming ranked games tonight. Can he carry his team to victory?',
  about:
    'This stream is all about high-level League of Legends gameplay. Expect clutch outplays, detailed commentary, and real-time engagement with fans.',
  comments: [
    {
      id: 1,
      author: {
        name: 'Alexander Mord',
        avatar: 'https://i.pravatar.cc/150?img=12',
      },
      content:
        'That was an insane outplay in mid lane, Faker never disappoints!',
      time: Date.now() - 1000 * 60 * 60 * 3, // 3h ago
      replies: [
        {
          id: 2,
          author: {
            name: 'John Doe',
            avatar: 'https://i.pravatar.cc/150?img=13',
          },
          content: 'Yeah, the flash into ultimate was perfectly timed.',
          time: Date.now() - 1000 * 60 * 60 * 2, // 2h ago
        },
        {
          id: 3,
          author: {
            name: 'Marc Lee',
            avatar: 'https://i.pravatar.cc/150?img=14',
          },
          content: 'I’ve rewatched that clip 3 times already, pure genius.',
          time: Date.now() - 1000 * 60 * 30, // 30m ago
        },
      ],
    },
  ],
  chats: [
    {
      id: 1,
      author: { name: 'davidvd', avatar: 'https://i.pravatar.cc/150?img=15' },
      message: 'Mid gap this game is too big 😂',
      time: Date.now() - 1000 * 60 * 20, // 20m ago
    },
    {
      id: 2,
      author: { name: 'op.bjsm', avatar: 'https://i.pravatar.cc/150?img=16' },
      message: 'Faker is smurfing, poor enemy team.',
      time: Date.now() - 1000 * 60 * 18, // 18m ago
    },
    {
      id: 3,
      author: { name: 'gabghaul', avatar: 'https://i.pravatar.cc/150?img=17' },
      message: 'Who else thinks T1 will win Worlds again?',
      time: Date.now() - 1000 * 60 * 15, // 15m ago
    },
    {
      id: 4,
      author: { name: 'op.bjsm', avatar: 'https://i.pravatar.cc/150?img=16' },
      message: 'That Baron steal was crazy!! 🔥🔥🔥',
      time: Date.now() - 1000 * 60 * 5, // 5m ago
    },
  ],
  bets: [
    {
      id: '01994e74-6001-7117-bf9b-2e1054fbc76f',
      eventId: '01994e74-6000-7117-bf9b-27e70122b033',
      author: {
        name: 'benjaminxx',
        avatar: 'https://i.pravatar.cc/150?img=10',
      },
      content: 'Got 9 kills & 1 streaks in just one LoL match',
      time: Date.now() - 1000 * 60 * 12,
      volume: '9812',
      betsCount: '464 Bets',
      hasBet: true,
    },
    {
      id: '01994e74-6001-7117-bf9b-2e1054fbc76f',
      eventId: '01994e74-6000-7117-bf9b-27e70122b033',

      author: {
        name: 'ben nota',
        avatar: 'https://i.pravatar.cc/150?img=9',
      },
      content: 'Got 30 kills & 2 streaks in just two LoL match',
      time: Date.now() - 1000 * 60 * 12,
      volume: '98123',
      betsCount: '30 Bets',
    },
    {
      id: '01994e74-6001-7117-bf9b-2e1054fbc76f',
      eventId: '01994e74-6000-7117-bf9b-27e70122b033',
      author: {
        name: 'jaminxx',
        avatar: 'https://i.pravatar.cc/150?img=18',
      },
      content: 'Got 33 kills & 3 streaks in just one LoL match',
      time: Date.now() - 1000 * 60 * 12,
      volume: '8712',
      betsCount: '64 Bets',
    },
  ],
};
export const livestreamDetailMockLive2: LivestreamDetail = {
  id: 2,
  title: 'Live trading',
  username: '0x3e63...bb12a',
  isLive: true,
  viewers: '36.5K',
  sourceUrl: '/video/stream1.mp4',
  thumbnailUrl:
    'https://i.ytimg.com/vi/NrqluaL3aoY/hq720.jpg?sqp=-oaymwEnCNAFEJQDSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLATINZwkCshndQk8OxamY5SOb0ZhQ',
  type: 'Gaming',
  author: {
    name: 'Faker',
    avatar: 'https://i.pravatar.cc/150?img=11',
  },
  stats: {
    volume: '$2.5k',
    volumeChange: '+1%',
    totalBets: '2,521',
    totalBetsChange: '+0.3%',
    holders: '543',
    holdersChange: '-9%',
    betsCreated: '31',
    betsCreatedChange: '+0.2%',
  },
  description: 'Streaming myself live trading, road to 1M baby',
  about:
    'Im a professional voice actor and YouTuber, Ive been creating content for over 3 years on youtube and thats probably why youre here! If not enjoy the stream and check out my content!',
  comments: [
    {
      id: 1,
      author: {
        name: 'Alexander Mord',
        avatar: 'https://i.pravatar.cc/150?img=12',
      },
      content:
        'That was an insane outplay in mid lane, Faker never disappoints!',
      time: Date.now() - 1000 * 60 * 60 * 3, // 3h ago
      replies: [
        {
          id: 2,
          author: {
            name: 'John Doe',
            avatar: 'https://i.pravatar.cc/150?img=13',
          },
          content: 'Yeah, the flash into ultimate was perfectly timed.',
          time: Date.now() - 1000 * 60 * 60 * 2, // 2h ago
        },
        {
          id: 3,
          author: {
            name: 'Marc Lee',
            avatar: 'https://i.pravatar.cc/150?img=14',
          },
          content: 'I’ve rewatched that clip 3 times already, pure genius.',
          time: Date.now() - 1000 * 60 * 30, // 30m ago
        },
      ],
    },
  ],
  chats: [
    {
      id: 1,
      author: { name: 'davidvd', avatar: 'https://i.pravatar.cc/150?img=15' },
      message:
        'ive been trying to get jakobs on it but ive been unlucky and getting 0 underbarrels on it lol 😂',
      time: Date.now() - 1000 * 60 * 20, // 20m ago
    },
    {
      id: 2,
      author: { name: 'op.bjsm', avatar: 'https://i.pravatar.cc/150?img=16' },
      message: 'tho looks like your reload is silly fast anyway',
      time: Date.now() - 1000 * 60 * 18, // 18m ago
    },
    {
      id: 3,
      author: { name: 'gabghaul', avatar: 'https://i.pravatar.cc/150?img=17' },
      message: 'stop playing the drums',
      time: Date.now() - 1000 * 60 * 15, // 15m ago
    },
    {
      id: 4,
      author: { name: 'op.bjsm', avatar: 'https://i.pravatar.cc/150?img=6' },
      message: 'big wiinnnnnnnnnnnnnn 🔥🔥🔥',
      time: Date.now() - 1000 * 60 * 5, // 5m ago
    },
    {
      id: 4,
      author: { name: 'otimausp', avatar: 'https://i.pravatar.cc/150?img=45' },
      message: 'STATEFARM🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥',
      time: Date.now() - 1000 * 60 * 5, // 5m ago
    },
  ],
  bets: [
    {
      id: '01994e74-6001-7117-bf9b-2e1054fbc76f',
      eventId: '01994e74-6000-7117-bf9b-27e70122b033',
      author: {
        name: 'holly.bear',
        avatar: 'https://i.pravatar.cc/150?img=54',
      },
      content: 'Creator gonna smash his keyboard',
      time: Date.now() - 1000 * 60 * 12,
      volume: '1819081232',
      betsCount: '0 Bets',
    },
    {
      id: '01994e74-6001-7117-bf9b-2e1054fbc76f',
      eventId: '01994e74-6000-7117-bf9b-27e70122b033',

      author: {
        name: 'Cen Kotata',
        avatar: 'https://i.pravatar.cc/150?img=29',
      },
      content: 'Hitting 10k profits by stream ends',
      time: Date.now() - 1000 * 60 * 12,
      volume: '819081232',
      betsCount: '31 Bets',
      hasBet: true,
    },
    {
      id: '01994e74-6001-7117-bf9b-2e1054fbc76f',
      eventId: '01994e74-6000-7117-bf9b-27e70122b033',
      author: {
        name: 'Kai meany',
        avatar: 'https://i.pravatar.cc/150?img=58',
      },
      content: 'His girlfriend gonna turn up during the stream',
      time: Date.now() - 1000 * 60 * 12,
      volume: '181908122',
      betsCount: '16 Bets',
    },
  ],
};
export const livestreamDetailMock2: LivestreamDetail = {
  id: 1,
  title: 'Livestream Title',
  username: '0x1234...abcd',
  isLive: true,
  viewers: '12.3K',
  sourceUrl: 'https://www.youtube.com/watch?v=bJ6N9yAOW5U&t=20s',
  thumbnailUrl: 'https://placehold.co/600x400',
  type: 'Category',
  author: {
    name: 'John Doe',
    avatar: 'https://i.pravatar.cc/150?img=1',
  },
  stats: {
    volume: '$50.0k',
    volumeChange: '+10%',
    totalBets: '12,345',
    totalBetsChange: '+2.1%',
    holders: '2,345',
    holdersChange: '-5%',
    betsCreated: '120',
    betsCreatedChange: '+3.4%',
  },
  description: 'This is a placeholder description for a livestream preview.',
  about:
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur at elit sit amet sapien bibendum viverra.',
  comments: [
    {
      id: 1,
      author: {
        name: 'Alice Example',
        avatar: 'https://i.pravatar.cc/150?img=2',
      },
      content: 'Lorem ipsum dolor sit amet, amazing stream!',
      time: Date.now() - 1000 * 60 * 60 * 3, // 3h ago
      replies: [
        {
          id: 2,
          author: {
            name: 'Bob Sample',
            avatar: 'https://i.pravatar.cc/150?img=3',
          },
          content: 'Totally agree, really enjoyed that part.',
          time: Date.now() - 1000 * 60 * 60 * 2, // 2h ago
        },
        {
          id: 3,
          author: {
            name: 'Charlie Test',
            avatar: 'https://i.pravatar.cc/150?img=4',
          },
          content: 'I keep rewatching this clip, so good!',
          time: Date.now() - 1000 * 60 * 30, // 30m ago
        },
      ],
    },
  ],
  chats: [
    {
      id: 1,
      author: { name: 'user123', avatar: 'https://i.pravatar.cc/150?img=5' },
      message: 'Lorem ipsum dolor sit amet 😂',
      time: Date.now() - 1000 * 60 * 20, // 20m ago
    },
    {
      id: 2,
      author: { name: 'guest456', avatar: 'https://i.pravatar.cc/150?img=6' },
      message: 'This is so entertaining!',
      time: Date.now() - 1000 * 60 * 18, // 18m ago
    },
    {
      id: 3,
      author: { name: 'viewer789', avatar: 'https://i.pravatar.cc/150?img=7' },
      message: 'Do you think they will win?',
      time: Date.now() - 1000 * 60 * 15, // 15m ago
    },
    {
      id: 4,
      author: { name: 'guest456', avatar: 'https://i.pravatar.cc/150?img=6' },
      message: 'That moment was insane!! 🔥🔥🔥',
      time: Date.now() - 1000 * 60 * 5, // 5m ago
    },
  ],
  bets: [
    {
      id: 'uuid-1',
      author: {
        name: 'SampleUser1',
        avatar: 'https://i.pravatar.cc/150?img=8',
      },
      content: 'Lorem ipsum bet content goes here.',
      time: Date.now() - 1000 * 60 * 12,
      volume: '1819081232',
      betsCount: '100 Bets',
      hasBet: true,
    },
    {
      id: 'uuid-2',
      author: {
        name: 'SampleUser2',
        avatar: 'https://i.pravatar.cc/150?img=9',
      },
      content: 'Another example bet content.',
      time: Date.now() - 1000 * 60 * 12,
      volume: '19081232',
      betsCount: '45 Bets',
    },
    {
      id: 'uuid-3',
      author: {
        name: 'SampleUser3',
        avatar: 'https://i.pravatar.cc/150?img=10',
      },
      content: 'Yet another bet preview here.',
      time: Date.now() - 1000 * 60 * 12,
      volume: '89081232',
      betsCount: '78 Bets',
    },
  ],
};
