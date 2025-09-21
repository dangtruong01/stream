import { ChainRepository } from '@models/repositories/chain.repository';
import { TransactionRepository } from '@models/repositories/transaction.repository';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { EEnvKey } from '@constants/env.constant';
import { TransactionStatus } from '../types/transaction';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { KafkaTopic } from '@modules/consumer/constants/consumer.constant';
import { buildContractTarget } from '@shared/utils/evm';
import dayjs from 'dayjs';
import { TransactionTarget } from '@modules/chain/constants/target.constant';
import {
    ClaimRewardPayload,
    CreateMarketPayload,
    DepositPayload,
    TransactionType,
    WithdrawPayload,
} from '@modules/consumer/messages/submit-transaction.message';
import { ethers, JsonRpcProvider, Wallet, Contract } from 'ethers';

@Injectable()
export class TransactionService {
    protected logger: Logger;
    protected configService: ConfigService;

    private rpcProvider: JsonRpcProvider;
    private adminWallet: Wallet;

    private streamContract: string;
    private conditionalMarketContract: string;
    private usdcContract: string;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        private readonly kafkaProducer: KafkaProducerService,
        private readonly chainRepository: ChainRepository,
        private readonly transactionRepository: TransactionRepository,
    ) {
        this.logger = this.loggerService.getLogger(TransactionService.name);
        this.configService = configService;

        this.rpcProvider = new JsonRpcProvider(this.configService.get(EEnvKey.RPC_URL));
        this.adminWallet = new Wallet(this.configService.get(EEnvKey.ADMIN_PRIVATE_KEY), this.rpcProvider);

        this.streamContract = this.configService.get(EEnvKey.STREAM_CONTRACT);
        this.conditionalMarketContract = this.configService.get(EEnvKey.CONDITIONAL_MARKET_CONTRACT);
        this.usdcContract = this.configService.get(EEnvKey.USDC_CONTRACT);
    }

    public getRpcProvider() {
        return this.rpcProvider;
    }

    public getAdminWallet() {
        return this.adminWallet;
    }

    public async getTransactionByHash(hash: string) {
        const tx = await this.rpcProvider.getTransaction(hash);
        const receipt = await this.rpcProvider.getTransactionReceipt(hash);

        return {
            transaction: tx,
            receipt: receipt
        };
    }

    public async estimateGas(contract: Contract, method: string, params: any[]) {
        try {
            return await contract[method].estimateGas(...params);
        } catch (error) {
            this.logger.error('Failed to estimate gas:', error);
            throw error;
        }
    }

    public async buildTransaction(type: TransactionType, data: object): Promise<any> {
        switch (type) {
            case TransactionType.CreateMarket:
                return this.buildCreateMarketTransaction(data as CreateMarketPayload);
            case TransactionType.Deposit:
                return this.buildDepositTransaction(data as DepositPayload);
            case TransactionType.Withdraw:
                return this.buildWithdrawTransaction(data as WithdrawPayload);
            case TransactionType.ClaimReward:
                return this.buildClaimRewardTransaction(data as ClaimRewardPayload);
        }
    }

    private async buildCreateMarketTransaction(data: CreateMarketPayload) {
        // Placeholder for EVM contract interaction
        this.logger.info('Building create market transaction for EVM', data);
        // TODO: Implement EVM-specific market creation
        throw new Error('EVM market creation not yet implemented');
    }

    private async buildDepositTransaction(data: DepositPayload) {
        // Placeholder for EVM contract interaction
        this.logger.info('Building deposit transaction for EVM', data);
        // TODO: Implement EVM-specific deposit
        throw new Error('EVM deposit not yet implemented');
    }

    private async buildWithdrawTransaction(data: WithdrawPayload) {
        // Placeholder for EVM contract interaction
        this.logger.info('Building withdraw transaction for EVM', data);
        // TODO: Implement EVM-specific withdrawal
        throw new Error('EVM withdrawal not yet implemented');
    }

    private async buildClaimRewardTransaction(data: ClaimRewardPayload) {
        // Placeholder for EVM contract interaction
        this.logger.info('Building claim reward transaction for EVM', data);
        // TODO: Implement EVM-specific reward claiming
        throw new Error('EVM reward claiming not yet implemented');
    }

    public async submitTransaction(target: string, userAddress: string, txData: any) {
        const chainData = await this.chainRepository.findOne({
            where: {
                target,
            },
        });

        const txEntity = this.transactionRepository.create({
            status: TransactionStatus.PENDING,
            transactionHash: '',
            target,
            userAddress,
            chainEventId: chainData?.id,
            createdAt: dayjs().toDate(),
        });

        await this.transactionRepository.save(txEntity);

        this.logger.info(`Transaction ${txEntity.id} created for target ${target}`);

        await this.kafkaProducer.sendMessage(KafkaTopic.SUBMIT_TRANSACTION, {
            transactionId: txEntity.id,
            target,
            data: txData,
        });

        return txEntity;
    }
}