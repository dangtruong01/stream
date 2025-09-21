import { Log } from 'ethers';
import { EventProcessor } from './event-processor';
import { BadRequestException, Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { UserRepository } from '@models/repositories/user.repository';
import { NotificationType } from '@modules/notification/types/notification';
import { MarketRepository } from '@models/repositories/market.repository';
import { OutcomeRepository } from '@models/repositories/outcome.repository';
import { OracleRepository } from '@models/repositories/oracle.repository';
import { ShareRepository } from '@models/repositories/share.repository';
import { WinrateRepository } from '@models/repositories/winrate.repository';
import { OutcomeType } from '@modules/market/types/outcome';
import { EEnvKey } from '@constants/env.constant';

@Injectable()
export class ClaimMarketEventProcessor extends EventProcessor {
    private unit: bigint;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        protected kafkaProducer: KafkaProducerService,
        private readonly userRepository: UserRepository,
        private readonly marketRepository: MarketRepository,
        private readonly oracleRepository: OracleRepository,
        private readonly outcomeRepository: OutcomeRepository,
        private readonly shareRepository: ShareRepository,
        private readonly winrateRepository: WinrateRepository,
    ) {
        super(loggerService, configService, kafkaProducer);
        this.unit = 10n ** BigInt(this.configService.get(EEnvKey.DECIMALS));
    }

    async process(event: Log) {
        const { market_id: marketId } = event.parsedJson as any;

        const [marketInfo, oracleInfo] = await Promise.all([
            this.marketRepository.findOneBy({ id: marketId }),
            this.oracleRepository.findOneBy({ marketId }),
        ]);

        if (!marketInfo || !oracleInfo) {
            throw new BadRequestException('Market not found');
        }

        const result = oracleInfo.winner ? OutcomeType.Yes : OutcomeType.No;
        const outcomeReward = await this.outcomeRepository.findOneBy({ marketId: marketId, type: result });
        if (!outcomeReward) {
            throw new BadRequestException('Outcome reward not found');
        }

        const usersRewarded = await this.shareRepository.find({
            where: { outcomeId: outcomeReward.id },
            relations: ['user'],
        });

        const loseResult = oracleInfo.winner ? OutcomeType.No : OutcomeType.Yes;
        const loseOutcome = await this.outcomeRepository.findOneBy({ marketId: marketId, type: loseResult });
        if (!loseOutcome) {
            throw new BadRequestException('Lose outcome not found');
        }

        const usersLost = await this.shareRepository.find({
            where: { outcomeId: loseOutcome.id },
            relations: ['user'],
        });

        const allUsers = [...usersRewarded, ...usersLost];
        const notifications = [];

        await this.userRepository.manager.transaction(async manager => {
            const updatedUsers = [];
            const winrates = [];

            for (const holder of allUsers) {
                if (usersRewarded.includes(holder)) {
                    const newBalance = holder.user.balance + holder.balance * this.unit;
                    updatedUsers.push({
                        id: holder.user.id,
                        balance: newBalance,
                    });
                    const winrate = await this.winrateRepository.findOneBy({ userId: holder.user.id });
                    if (!winrate) {
                        winrates.push(
                            this.winrateRepository.create({
                                userId: holder.user.id,
                                win: 1,
                                total: 1,
                            }),
                        );
                    } else {
                        winrate.win += 1;
                        winrate.total += 1;
                        winrates.push(winrate);
                    }
                    notifications.push({
                        userId: holder.user.id,
                        type: NotificationType.ClaimedReward,
                        message: `You have won ${holder.balance} from market ${marketInfo.name}`,
                        data: {
                            amount: holder.balance,
                        },
                    });
                } else {
                    const winrate = await this.winrateRepository.findOneBy({ userId: holder.user.id });
                    if (!winrate) {
                        winrates.push(
                            this.winrateRepository.create({
                                userId: holder.user.id,
                                win: 0,
                                total: 1,
                            }),
                        );
                    } else {
                        winrate.total += 1;
                        winrates.push(winrate);
                    }
                    notifications.push({
                        userId: holder.user.id,
                        type: NotificationType.ClaimedReward,
                        message: `You have lost ${holder.balance} from market ${marketInfo.name}`,
                        data: {
                            amount: holder.balance,
                        },
                    });
                }
            }
            await manager.save(this.userRepository.target, updatedUsers);
            await manager.save(this.winrateRepository.target, winrates);
        });

        await this.createNotification(notifications);
    }
}
