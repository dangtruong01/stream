import { Log } from 'ethers';
import { EventProcessor } from './event-processor';
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { NotificationType } from '@modules/notification/types/notification';
import { MarketRepository } from '@models/repositories/market.repository';

@Injectable()
export class NewMarketEventProcessor extends EventProcessor {
    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        protected kafkaProducer: KafkaProducerService,

        private readonly marketRepository: MarketRepository,
    ) {
        super(loggerService, configService, kafkaProducer);
    }

    async process(event: Log) {
        // TODO: Parse EVM event data from log
        const marketId = event.topics[1]; // Example - adjust based on actual event structure
        const objectId = event.topics[2]; // Example - adjust based on actual event structure

        const marketInfo = await this.marketRepository.findOneBy({
            id: marketId,
        });

        if (marketInfo) {
            marketInfo.isActive = true;
            marketInfo.onchainId = objectId;
            marketInfo.transactionHash = event.transactionHash;
        }

        await this.marketRepository.save(marketInfo);

        await this.createNotification([
            {
                userId: marketInfo.userId,
                type: NotificationType.MarketCreated,
                message: `Your market ${marketInfo.name} has been created`,
                data: {
                    marketInfo,
                },
            },
        ]);
    }
}
