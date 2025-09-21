import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'log4js';
import { KafkaTopic } from '@modules/consumer/constants/consumer.constant';
import { NotificationType } from '@modules/notification/types/notification';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { Log } from 'ethers';

@Injectable()
export abstract class EventProcessor {
    protected logger: Logger;
    protected configService: ConfigService;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        protected kafkaProducer: KafkaProducerService,
    ) {
        this.logger = this.loggerService.getLogger(EventProcessor.name);
        this.configService = configService;
    }

    abstract process(event: Log): Promise<void>;

    protected async createNotification(
        notifications: { userId: string; type: NotificationType; message: string; data: any }[],
    ) {
        const msgMetaData = await this.kafkaProducer.produce({
            topic: KafkaTopic.CREATE_NOTIFICATION,
            messages: [
                {
                    value: JSON.stringify({
                        notifications,
                    }),
                },
            ],
        });

        this.logger.debug(msgMetaData);
    }
}
