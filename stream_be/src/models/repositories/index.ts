import { AuthRepository } from './auth.repository';
import { ChainRepository } from './chain.repository';
import { MarketRepository } from './market.repository';
import { NotificationRepository } from './notification.repository';
import { OrderRepository } from './order.repository';
import { OutcomeRepository } from './outcome.repository';
import { ShareRepository } from './share.repository';
import { TradeRepository } from './trade.repository';
import { TransactionRepository } from './transaction.repository';
import { UserRepository } from './user.repository';
import { CommentRepository } from '@models/repositories/comment.repository';
import { CategoryRepository } from '@models/repositories/category.repository';
import { BalanceChangeRepository } from './balance-change.repository';
import { OracleRepository } from '@models/repositories/oracle.repository';
import { SnapshotPriceRepository } from './snapshot-price.repository';
import { SnapshotPnlRepository } from './snapshot-pnl.repository';
import { SnapshotBalanceRepository } from './snapshot-balance.repository';
import { WinrateRepository } from '@models/repositories/winrate.repository';
import { WatchlistRepository } from './watchlist.repository';
import { EventRepository } from '@models/repositories/event.repository';

export const Repositories = [
    AuthRepository,
    UserRepository,

    BalanceChangeRepository,
    WinrateRepository,

    MarketRepository,
    EventRepository,
    CategoryRepository,
    CommentRepository,
    OutcomeRepository,
    ShareRepository,
    OracleRepository,

    OrderRepository,
    TradeRepository,

    ChainRepository,
    TransactionRepository,

    NotificationRepository,

    SnapshotPriceRepository,
    SnapshotPnlRepository,
    SnapshotBalanceRepository,

    WatchlistRepository,
];
