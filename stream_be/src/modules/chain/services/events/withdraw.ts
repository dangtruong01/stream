import { Log } from 'ethers';
import { EventProcessor } from './event-processor';
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { UserRepository } from '@models/repositories/user.repository';
import { BalanceChangeRepository } from '@models/repositories/balance-change.repository';
import { NotificationType } from '@modules/notification/types/notification';
import { BalanceChangeStatus } from '@modules/user/types/balance-change.type';

@Injectable()
export class WithdrawEventProcessor extends EventProcessor {
    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        protected kafkaProducer: KafkaProducerService,

        private readonly userRepository: UserRepository,
        private readonly balanceChangeRepository: BalanceChangeRepository,
    ) {
        super(loggerService, configService, kafkaProducer);
    }

    async process(event: Log) {
        // TODO: Parse EVM event data from log
        const withdrawId = event.topics[1]; // Example - adjust based on actual event structure
        const amount = event.data; // Example - adjust based on actual event structure

        const withdrawInfo = await this.balanceChangeRepository.findOneBy({
            id: withdrawId,
        });

        if (!withdrawInfo) {
            this.logger.error('Withdraw info not found');
            return;
        }

        withdrawInfo.status = BalanceChangeStatus.Success;
        withdrawInfo.transactionHash = event.transactionHash;

        await this.balanceChangeRepository.save(withdrawInfo);

        await this.createNotification([
            {
                userId: withdrawInfo.userId,
                type: NotificationType.Withdrawn,
                message: `You have withdrown ${amount} to your account`,
                data: {
                    amount,
                },
            },
        ]);
    }
}
