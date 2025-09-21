import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Consumer, ConsumerRunConfig, ConsumerSubscribeTopics, Kafka } from 'kafkajs';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { EEnvKey } from '@constants/env.constant';

@Injectable()
export class KafkaConsumerService implements OnApplicationShutdown {
    protected logger: Logger;
    protected configService: ConfigService;
    private readonly kafka: Kafka;
    private readonly consumers: Consumer[] = [];

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
    ) {
        this.logger = this.loggerService.getLogger(KafkaConsumerService.name);
        this.configService = configService;

        this.kafka = new Kafka({
            clientId: 'kafka',
            brokers: [`${this.configService.get(EEnvKey.KAFKA_HOST)}:${this.configService.get(EEnvKey.KAFKA_PORT)}`],
        });
    }

    async onApplicationShutdown() {
        for (const consumer of this.consumers) {
            await consumer.disconnect();
        }
    }

    async consume(groupId: string, topics: ConsumerSubscribeTopics, config: ConsumerRunConfig) {
        const consumer: Consumer = this.kafka.consumer({
            allowAutoTopicCreation: true,
            groupId: groupId,
        });
        await consumer.connect();
        await consumer.subscribe(topics);
        await consumer.run({
            ...config,
            autoCommit: false,
            eachMessage: async payload => {
                try {
                    await config.eachMessage(payload);
                    await consumer.commitOffsets([
                        {
                            topic: payload.topic,
                            partition: payload.partition,
                            offset: (parseInt(payload.message.offset) + 1).toString(),
                        },
                    ]);
                } catch (error) {
                    this.logger.error(error);
                }
            },
        });
        this.consumers.push(consumer);
    }
}
