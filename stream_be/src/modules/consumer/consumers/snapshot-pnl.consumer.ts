import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { SnapshotPnlService } from '@modules/analytic/services/snapshot-pnl.service';
import { Logger } from 'log4js';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class SnapshotPnlConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly snapshotService: SnapshotPnlService,
    ) {
        this.logger = this.loggerService.getLogger(SnapshotPnlConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.SNAPSHOT_PNL]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.SNAPSHOT_PNL,
            { topics: [KafkaTopic.SNAPSHOT_PNL] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });

                    const snapshot = JSON.parse(message.value.toString());
                    await this.snapshotService.snapshot(snapshot.userId, snapshot.timestamp);
                },
            },
        );
    }
}
