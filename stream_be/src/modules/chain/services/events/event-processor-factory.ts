import { Injectable } from '@nestjs/common';
import { DepositEventProcessor } from './deposit';
import { EventProcessor } from './event-processor';
import { WithdrawEventProcessor } from './withdraw';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { EEnvKey } from '@constants/env.constant';
import { MergeEventProcessor } from './merge';
import { NewMarketEventProcessor } from './new-market';
import { TransferEventProcessor } from './transfer';
import { ClaimMarketEventProcessor } from './claim-market';
import { MintEventProcessor } from './mint';

@Injectable()
export class EventProcessorFactory {
    protected logger: Logger;
    protected configService: ConfigService;

    private streamContract: string;
    private conditionalMarketContract: string;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        private readonly depositEventProcessor: DepositEventProcessor,
        private readonly withdrawEventProcessor: WithdrawEventProcessor,
        private readonly newMarketEventProcessor: NewMarketEventProcessor,
        private readonly mintEventProcessor: MintEventProcessor,
        private readonly transferEventProcessor: TransferEventProcessor,
        private readonly mergeEventProcessor: MergeEventProcessor,
        private readonly claimMarketEventProcessor: ClaimMarketEventProcessor,
    ) {
        this.logger = this.loggerService.getLogger(EventProcessorFactory.name);
        this.configService = configService;

        this.streamContract = this.configService.get(EEnvKey.STREAM_CONTRACT);
        this.conditionalMarketContract = this.configService.get(EEnvKey.CONDITIONAL_MARKET_CONTRACT);
    }

    public getProcessor(eventType: string): EventProcessor | undefined {
        switch (eventType) {
            case 'DepositEvent':
                return this.depositEventProcessor;
            case 'WithdrawEvent':
                return this.withdrawEventProcessor;
            case 'NewMarketEvent':
                return this.newMarketEventProcessor;
            case 'MintEvent':
                return this.mintEventProcessor;
            case 'TransferEvent':
                return this.transferEventProcessor;
            case 'MergeEvent':
                return this.mergeEventProcessor;
            case 'ClaimEvent':
                return this.claimMarketEventProcessor;
            default:
                return undefined;
        }
    }
}
