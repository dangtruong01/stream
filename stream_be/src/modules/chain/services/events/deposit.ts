import { EventProcessor } from './event-processor';
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { UserRepository } from '@models/repositories/user.repository';
import { BalanceChangeRepository } from '@models/repositories/balance-change.repository';
import { NotificationType } from '@modules/notification/types/notification';
import { BalanceChangeType, BalanceChangeStatus } from '@modules/user/types/balance-change.type';
import dayjs from 'dayjs';
import { Log } from 'ethers';

@Injectable()
export class DepositEventProcessor extends EventProcessor {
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
        const owner = event.topics[1]; // Example - adjust based on actual event structure
        const amount = event.data; // Example - adjust based on actual event structure
        const userInfo = await this.userRepository.findOneBy({
            address: owner,
        });

        if (userInfo) {
            userInfo.addBalance(BigInt(amount));

            const depositInfo = await this.balanceChangeRepository.create({
                userId: userInfo.id,
                amount,
                from: event.address,
                type: BalanceChangeType.Deposit,
                status: BalanceChangeStatus.Success,
                timestamp: dayjs().unix(),
                transactionHash: event.transactionHash,
            });
            await this.userRepository.manager.transaction(async manager => {
                await manager.save(userInfo);
                await manager.save(depositInfo);
            });
        } else {
            this.logger.error('User not found');
        }

        await this.createNotification([
            {
                userId: userInfo.id,
                type: NotificationType.Deposited,
                message: `You have deposited ${amount} to your account`,
                data: {
                    amount,
                },
            },
        ]);
    }
}
