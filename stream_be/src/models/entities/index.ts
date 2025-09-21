import { AuthEntity } from './auth.entity';
import { ChainEventEntity } from './chain-event.entity';
import { ChainEntity } from './chain.entity';
import { MarketEntity } from './market.entity';
import { NotificationEntity } from './notification.entity';
import { OrderEntity } from './order.entity';
import { OutcomeEntity } from './outcome.entity';
import { ShareEntity } from './share.entity';
import { TokenEntity } from './token.entity';
import { TradeEntity } from './trade.entity';
import { TransactionEntity } from './transaction.entity';
import { UserEntity } from './user.entity';
import { CommentEntity } from '@models/entities/comment.entity';
import { CategoryEntity } from '@models/entities/category.entity';
import { BalanceChangeEntity } from './balance-change.entity';
import { OracleEntity } from '@models/entities/oracle.entity';
import { SnapshotPriceEntity } from './snapshot-price.entity';
import { SnapshotPnlEntity } from './snapshot-pnl.entity';
import { SnapshotBalanceEntity } from './snapshot-balance.entity';
import { WinrateEntity } from '@models/entities/winrate.entity';
import { WatchlistEntity } from './watchlist.entity';
import { EventEntity } from '@models/entities/event.entity';

export const Entities = [
    AuthEntity,
    UserEntity,

    BalanceChangeEntity,
    WinrateEntity,

    MarketEntity,
    EventEntity,
    OutcomeEntity,
    CommentEntity,
    CategoryEntity,
    ShareEntity,
    OracleEntity,

    OrderEntity,
    TradeEntity,

    ChainEntity,
    ChainEventEntity,
    TokenEntity,
    TransactionEntity,

    NotificationEntity,

    SnapshotPriceEntity,
    SnapshotPnlEntity,
    SnapshotBalanceEntity,

    WatchlistEntity,
];
