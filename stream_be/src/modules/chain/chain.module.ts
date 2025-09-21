import { Module } from '@nestjs/common';
import { ChainService } from './services/chain.service';
import { TransactionService } from './services/transaction.service';
import { NonceManagerService } from './services/nonce-manager.service';
import { EventService } from './services/event.service';
import { DepositEventProcessor } from './services/events/deposit';
import { WithdrawEventProcessor } from './services/events/withdraw';
import { EventProcessorFactory } from './services/events/event-processor-factory';
import { NewMarketEventProcessor } from './services/events/new-market';
import { MintEventProcessor } from './services/events/mint';
import { MergeEventProcessor } from './services/events/merge';
import { TransferEventProcessor } from './services/events/transfer';
import { ClaimMarketEventProcessor } from '@modules/chain/services/events/claim-market';

const services = [ChainService, TransactionService, EventService, NonceManagerService];
const providers = [
    EventProcessorFactory,
    DepositEventProcessor,
    WithdrawEventProcessor,
    NewMarketEventProcessor,
    MintEventProcessor,
    MergeEventProcessor,
    TransferEventProcessor,
    ClaimMarketEventProcessor,
    ...services,
];

@Module({
    imports: [],
    controllers: [],
    providers: [...providers],
    exports: [...services],
})
export class ChainModule {}
