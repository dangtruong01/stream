import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { VolumeLeaderboardService } from '@modules/analytic/services/volume-leaderboard.service';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class AddVolumeLeaderboarConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,

        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly volumeLeaderboardService: VolumeLeaderboardService,
    ) {
        this.logger = this.loggerService.getLogger(AddVolumeLeaderboarConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.ANALYSE_TRADE]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.ANALYSE_TRADE,
            { topics: [KafkaTopic.ANALYSE_TRADE] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });
                    const orderInfo = JSON.parse(message.value.toString());
                    await this.volumeLeaderboardService.update(orderInfo.userId, BigInt(orderInfo.amount));
                },
            },
        );
    }
}
