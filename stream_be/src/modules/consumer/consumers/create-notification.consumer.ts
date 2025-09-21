import { Injectable, OnModuleInit } from '@nestjs/common';
import { KafkaAdminService } from '@shared/modules/kafka/services/kafka-admin.service';
import { KafkaConsumerService } from '@shared/modules/kafka/services/kafka-consumer.service';
import { KafkaTopic } from '../constants/consumer.constant';
import { NotificationService } from '@modules/notification/services/notification.service';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { KafkaGroup } from '../constants/group.constant';

@Injectable()
export class CreateNotificationConsumer implements OnModuleInit {
    protected logger: Logger;

    constructor(
        protected loggerService: LoggerService,
        private readonly kafkaConsumerService: KafkaConsumerService,
        private readonly kafkaAdminService: KafkaAdminService,
        private readonly notificationService: NotificationService,
    ) {
        this.logger = this.loggerService.getLogger(CreateNotificationConsumer.name);
    }

    async onModuleInit() {
        await this.kafkaAdminService.createTopics([KafkaTopic.CREATE_NOTIFICATION]);
        await this.kafkaConsumerService.consume(
            KafkaGroup.CREATE_NOTIFICATION,
            { topics: [KafkaTopic.CREATE_NOTIFICATION] },
            {
                eachMessage: async ({ topic, partition, message }) => {
                    this.logger.debug({
                        topic,
                        partition,
                        value: message.value.toString(),
                    });
                    const notifications = JSON.parse(message.value.toString()).notifications;
                    await this.notificationService.create(notifications);
                },
            },
        );
    }
}
