import { TradeService } from '@modules/order/services/trade.service';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { Match } from '@modules/matching-engine/order-book';
import { plainToClass } from 'class-transformer';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class ExecuteTradeConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly tradeService: TradeService,
    ) {
        this.logger = this.loggerService.getLogger(ExecuteTradeConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.EXECUTE_TRADE]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.EXECUTE_TRADE,
            { topics: [KafkaTopic.EXECUTE_TRADE] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });
                    const matches = plainToClass(Match, JSON.parse(message.value.toString()));
                    await this.tradeService.executeTrade(matches);
                },
            },
        );
    }
}
