import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { Logger } from 'log4js';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { KafkaGroup } from '../constants/group.constant';
import { WalletService } from '@modules/user/services/wallet.service';
import { RefundMessage } from '@modules/consumer/messages/refund.message';

@Injectable()
export class RefundConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly walletService: WalletService,
    ) {
        this.logger = this.loggerService.getLogger(RefundConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.REFUND]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.REFUND,
            { topics: [KafkaTopic.REFUND] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });

                    const msg = JSON.parse(message.value.toString()) as RefundMessage;
                    await this.walletService.refund(msg.userId, msg.amount, msg.note);
                },
            },
        );
    }
}
