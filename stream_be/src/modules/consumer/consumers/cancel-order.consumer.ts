import { OrderEntity } from '@models/entities/order.entity';
import { MatchingEngineService } from '@modules/matching-engine/services/matching-engine.service';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class CancelOrderConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,

        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly matchingEngineService: MatchingEngineService,
    ) {
        this.logger = this.loggerService.getLogger(CancelOrderConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.CANCEL_ORDER]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.CANCEL_ORDER,
            { topics: [KafkaTopic.CANCEL_ORDER] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });
                    const orderInfo = JSON.parse(message.value.toString()) as OrderEntity;
                    await this.matchingEngineService.cancelOrder(orderInfo);
                },
            },
        );
    }
}
