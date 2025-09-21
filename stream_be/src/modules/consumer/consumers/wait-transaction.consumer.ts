import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { TransactionService } from '@modules/chain/services/transaction.service';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class WaitTransactionConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly transactionService: TransactionService,
    ) {
        this.logger = this.loggerService.getLogger(WaitTransactionConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.WAIT_TRANSACTION]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.WAIT_TRANSACTION,
            { topics: [KafkaTopic.WAIT_TRANSACTION] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });

                    const txHash = JSON.parse(message.value.toString()).txHash;
                    await this.transactionService.waitForTransaction(txHash);
                },
            },
        );
    }
}
