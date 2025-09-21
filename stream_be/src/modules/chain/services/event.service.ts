import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { Log } from 'ethers';
import { EEnvKey } from '@constants/env.constant';
import { EventProcessorFactory } from './events/event-processor-factory';
@Injectable()
export class EventService {
    protected logger: Logger;
    protected configService: ConfigService;

    private unit: bigint;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        private eventProcessorFactory: EventProcessorFactory,
    ) {
        this.logger = this.loggerService.getLogger(EventService.name);
        this.configService = configService;
        this.unit = 10n ** BigInt(this.configService.get(EEnvKey.DECIMALS));
    }

    public async proccessEvent(events: Log[]) {
        for (const event of events) {
            this.logger.info('Event proccessed: ', event);

            // TODO: Extract event name from EVM log
            const eventName = 'DepositEvent'; // Example - derive from log.topics[0]
            const processor = this.eventProcessorFactory.getProcessor(eventName);
            if (processor) {
                await processor.process(event);
            } else {
                this.logger.warn(`No processor found for event type: ${event.type}`);
            }
        }
    }
}
