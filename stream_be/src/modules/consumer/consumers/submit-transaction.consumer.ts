import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { TransactionService } from '@modules/chain/services/transaction.service';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { KafkaGroup } from '../constants/group.constant';
import {
    BuiltTransactionData,
    RawTransactionData,
    SubmitTransactionMessage,
} from '@modules/consumer/messages/submit-transaction.message';

@Injectable()
export class SubmitTransactionConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly transactionService: TransactionService,
    ) {
        this.logger = this.loggerService.getLogger(SubmitTransactionConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.SUBMIT_TRANSACTION]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.SUBMIT_TRANSACTION,
            { topics: [KafkaTopic.SUBMIT_TRANSACTION] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });
                    // TODO: Implement submitTransaction method in TransactionService
                    const { txData, built } = JSON.parse(message.value.toString()) as SubmitTransactionMessage;

                    if (built) {
                        const { bytes, signatures } = txData as BuiltTransactionData;
                        await this.transactionService.submitTransaction(bytes, signatures);
                    } else {
                        const { type, data } = txData as RawTransactionData;

                        const tx = await this.transactionService.buildTransaction(type, data);

                        const { bytes, signature } = await this.transactionService.signAdminTransaction(tx);
                        await this.transactionService.submitTransaction(bytes, [signature]);
                    }
                },
            },
        );
    }
}
