import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { SnapshotPriceEntity } from '@models/entities/snapshot-price.entity';
import { SnapshotPriceService } from '@modules/analytic/services/snapshot-price.service';
import { Logger } from 'log4js';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class SnapshotPriceConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly snapshotService: SnapshotPriceService,
    ) {
        this.logger = this.loggerService.getLogger(SnapshotPriceConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.SNAPSHOT_PRICE]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.SNAPSHOT_PRICE,
            { topics: [KafkaTopic.SNAPSHOT_PRICE] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });

                    const snapshot = JSON.parse(message.value.toString()) as SnapshotPriceEntity;
                    await this.snapshotService.snapshotPrice(snapshot);
                },
            },
        );
    }
}
