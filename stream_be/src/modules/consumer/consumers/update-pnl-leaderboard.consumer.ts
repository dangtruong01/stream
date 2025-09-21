import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { PnlLeaderboardService } from '@modules/analytic/services/pnl-leaderboard.service';
import { Logger } from 'log4js';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class UpdatePnlLeaderboarConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly pnlLeaderboardService: PnlLeaderboardService,
    ) {
        this.logger = this.loggerService.getLogger(UpdatePnlLeaderboarConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.CALCULATE_PNL_LEADERBOARD]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.CALCULATE_PNL_LEADERBOARD,
            { topics: [KafkaTopic.CALCULATE_PNL_LEADERBOARD] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });
                    const msg = JSON.parse(message.value.toString());
                    await this.pnlLeaderboardService.insert(msg.userId, BigInt(msg.value));
                },
            },
        );
    }
}
