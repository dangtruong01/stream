import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { Log } from 'ethers';
import { EventService } from '@modules/chain/services/event.service';
import { Logger } from 'log4js';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class ProccessEventConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly eventService: EventService,
    ) {
        this.logger = this.loggerService.getLogger(ProccessEventConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.PROCCESS_EVENT]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.PROCCESS_EVENT,
            { topics: [KafkaTopic.PROCCESS_EVENT] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });

                    const events = JSON.parse(message.value.toString()).events as Log[];
                    await this.eventService.proccessEvent(events);
                },
            },
        );
    }
}
