import { UserRepository } from '@models/repositories/user.repository';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { InjectRedis } from '@songkeys/nestjs-redis';
import Redis from 'ioredis';
import { Logger } from 'log4js';
import { UserEntity } from '@models/entities/user.entity';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { KafkaTopic } from '@modules/consumer/constants/consumer.constant';
import { TransactionService } from '@modules/chain/services/transaction.service';
import { BalanceChangeRepository } from '@models/repositories/balance-change.repository';
import { paginate } from 'nestjs-typeorm-paginate';
import { BalanceChangeEntity } from '@models/entities/balance-change.entity';
import { BalanceChangeStatus, BalanceChangeType } from '../types/balance-change.type';
import { FindOptionsWhere } from 'typeorm';
import { SubmitTransactionMessage } from '@modules/consumer/messages/submit-transaction.message';

@Injectable()
export class WalletService {
    protected logger: Logger;
    protected configService: ConfigService;

    constructor(
        protected loggerService: LoggerService,
        protected jwtService: JwtService,
        configService: ConfigService,
        @InjectRedis() private readonly redis: Redis,
        private readonly kafkaProducer: KafkaProducerService,
        private readonly transactionService: TransactionService,
        private readonly userRepository: UserRepository,
        private readonly balanceChangeRepository: BalanceChangeRepository,
    ) {
        this.logger = this.loggerService.getLogger(WalletService.name);
        this.configService = configService;
    }

    public async requestDeposit(userInfo: UserEntity, amount: bigint) {
        const tx = this.transactionService.buildGasslessTransaction(
            userInfo.address,
            await this.transactionService.buildDepositTransaction({
                sender: userInfo.address,
                amount: amount.toString(10),
            }),
        );

        return tx;
    }

    public async deposit(userInfo: UserEntity, txBytes: string, signatures: string[]) {
        const adminSignature = await this.transactionService.doubleSignTransaction(txBytes);
        signatures.push(adminSignature.signature);
        const msg: SubmitTransactionMessage = {
            txData: {
                bytes: txBytes,
                signatures: signatures,
            },
            built: true,
        };
        const msgMetadata = await this.kafkaProducer.produce({
            topic: KafkaTopic.SUBMIT_TRANSACTION,
            messages: [
                {
                    value: JSON.stringify(msg),
                },
            ],
        });
        this.logger.debug(msgMetadata);
    }

    public async requestWithdraw(userInfo: UserEntity, amount: bigint, to: string) {
        const withdrawInfo = this.balanceChangeRepository.create({
            userId: userInfo.id,
            amount,
            type: BalanceChangeType.Withdraw,
            to,
            status: BalanceChangeStatus.Pending,
        });
        const SavedWithdrawInfo = await this.balanceChangeRepository.save(withdrawInfo);
        const tx = await this.transactionService.buildWithdrawTransaction({
            user: userInfo.address,
            withdrawId: withdrawInfo.id,
            amount: amount.toString(10),
        })
        return {
            withdrawId: SavedWithdrawInfo.id,
            txData: tx,
        };
    }

    public async withdraw(userInfo: UserEntity, id: string, txBytes: string, signatures: string[]) {
        const withdrawInfo = await this.balanceChangeRepository.findOneBy({id});
        if (!withdrawInfo) {
            throw new Error('Withdraw request not found');
        }
        if (withdrawInfo.status !== BalanceChangeStatus.Pending) {
            throw new Error('Withdraw request already processed');
        }

        userInfo.reduceBalance(withdrawInfo.amount);
        withdrawInfo.status = BalanceChangeStatus.Success;

        await this.userRepository.manager.transaction(async manager => {
            await manager.save(userInfo);
            await manager.save(withdrawInfo);
        });

        const adminSignature = await this.transactionService.doubleSignTransaction(txBytes);
        signatures.push(adminSignature.signature);

        const msg: SubmitTransactionMessage = {
            txData: {
                bytes: txBytes,
                signatures: signatures,
            },
            built: true,
        };

        const msgMetadata = await this.kafkaProducer.produce({
            topic: KafkaTopic.SUBMIT_TRANSACTION,
            messages: [
                {
                    value: JSON.stringify(msg),
                },
            ],
        });

        this.logger.debug(msgMetadata);
    }

    public async getTransactionHistory(
        userInfo: UserEntity,
        page: number,
        limit: number,
        where: FindOptionsWhere<BalanceChangeEntity>,
    ) {
        return await paginate<BalanceChangeEntity>(
            this.balanceChangeRepository,
            {
                page,
                limit,
            },
            {
                where: { userId: userInfo.id, ...where },
                order: { timestamp: 'DESC' },
            },
        );
    }

    public async refund(userId: string, amount: bigint, note?: string) {
        const userInfo = await this.userRepository.findOneBy({ id: userId });

        const refundInfo = this.balanceChangeRepository.create({
            userId: userInfo.id,
            amount,
            type: BalanceChangeType.Refund,
            note,
        });

        userInfo.addBalance(amount);

        await this.userRepository.manager.transaction(async manager => {
            await manager.save(userInfo);
            await manager.save(refundInfo);
        });
    }
}
