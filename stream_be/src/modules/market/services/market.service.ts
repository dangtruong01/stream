import { MarketEntity } from '@models/entities/market.entity';
import { MarketRepository } from '@models/repositories/market.repository';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { InjectRedis } from '@songkeys/nestjs-redis';
import Redis from 'ioredis';
import { Logger } from 'log4js';
import { IPaginationOptions, paginate, Pagination } from 'nestjs-typeorm-paginate';
import { FindOptionsWhere } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { OutcomeRepository } from '@models/repositories/outcome.repository';
import { CategoryRepository } from '@models/repositories/category.repository';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { TransactionService } from '@modules/chain/services/transaction.service';
import dayjs from 'dayjs';
import { MatchingEngineService } from '@modules/matching-engine/services/matching-engine.service';
import { OracleRepository } from '@models/repositories/oracle.repository';
import { OracleService } from '@modules/oracle/services/oracle.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { OrderSide } from '@modules/order/types/order';
import { ShareRepository } from '@models/repositories/share.repository';
import { ShareEntity } from '@models/entities/share.entity';
import { OrderRepository } from '@models/repositories/order.repository';

export class MarketService {
    protected logger: Logger;
    protected configService: ConfigService;

    constructor(
        protected loggerService: LoggerService,
        protected jwtService: JwtService,
        configService: ConfigService,
        @InjectRedis() private readonly redis: Redis,
        @InjectQueue('market') private readonly marketQueue: Queue,
        private kafkaProducer: KafkaProducerService,
        private transactionService: TransactionService,
        private matchingEngineService: MatchingEngineService,

        private oracleServices: OracleService,
        private marketRepository: MarketRepository,
        private outcomeRepository: OutcomeRepository,
        private categoryRepository: CategoryRepository,
        private oracleRepository: OracleRepository,
        private shareRepository: ShareRepository,
        private orderRepository: OrderRepository,
    ) {
        this.logger = this.loggerService.getLogger(MarketService.name);
        this.configService = configService;
    }

    // TODO: Improve filter of this method
    public async paginate(
        options: IPaginationOptions,
        filters: { name?: string; categories?: string; userId?: string },
    ): Promise<Pagination<MarketEntity>> {
        const queryBuilder = this.marketRepository.createQueryBuilder('market');

        if (filters.name) {
            queryBuilder.andWhere('market.name LIKE :name', { name: `%${filters.name}%` });
        }

        if (filters.categories) {
            const categoryNames = filters.categories.split(',').map(name => name.trim());
            categoryNames.forEach((category, index) => {
                queryBuilder.andWhere(`FIND_IN_SET(:category${index}, market.category)`, {
                    [`category${index}`]: category,
                });
            });
        }

        if (filters.userId) {
            queryBuilder.andWhere('market.userId = :userId', { userId: filters.userId });
        }
        queryBuilder.andWhere({
            isActive: true,
        });

        return await paginate<MarketEntity>(queryBuilder, options);
    }

    public async popular(options: IPaginationOptions, categories?: string): Promise<Pagination<MarketEntity>> {
        const queryBuilder = this.marketRepository.createQueryBuilder('market');

        if (categories) {
            const categoryNames = categories.split(',').map(name => name.trim());
            categoryNames.forEach((category, index) => {
                queryBuilder.andWhere(`FIND_IN_SET(:category${index}, market.category)`, {
                    [`category${index}`]: category,
                });
            });
        }
        queryBuilder.orderBy('market.volume', 'DESC');
        queryBuilder.andWhere('market.isActive = 1');
        queryBuilder.andWhere('market.endTime > :now', { now: dayjs().unix() });

        return await paginate<MarketEntity>(queryBuilder, options);
    }

    async search(name: string) {
        return await this.marketRepository
            .createQueryBuilder()
            .select()
            .where(`MATCH(name) AGAINST ('${name}' IN NATURAL LANGUAGE MODE)`)
            .getMany();
    }

    async find(condition: FindOptionsWhere<MarketEntity>) {
        try {
            const marketInfo = await this.marketRepository.findOne({
                where: condition,
                relations: ['outcomes'],
            });
            return marketInfo;
        } catch (err) {
            this.logger.error(err);
            throw new BadRequestException();
        }
    }

    // public async create(userInfo: UserEntity, market: CreateMarketRequestDto): Promise<MarketEntity> {
    // if (dayjs.unix(market.endTime).isBefore(dayjs().unix())) {
    //     throw new BadRequestException('Invalid end time');
    // }
    // const marketInfo = this.marketRepository.create({
    //     ...market,
    //     payoutTime: dayjs.unix(market.endTime).add(3, 'day').unix(),
    //     conditions_str: market.conditions,
    //     userId: userInfo.id,
    // });
    //
    // const questionId = this.oracleServices.calculateQuestionId(marketInfo.id);
    //
    // const oracleInfo = this.oracleRepository.create({
    //     marketId: marketInfo.id,
    //     questionId: questionId,
    // });
    //
    // userInfo.reduceBalance(BigInt(this.configService.get(EEnvKey.FEE_CREATE_MARKET)));
    //
    // const outcomeYesInfo = this.outcomeRepository.create({
    //     marketId: marketInfo.id,
    //     type: OutcomeType.Yes,
    //     askLiquidity: 0n,
    //     askPrice: 0n,
    //     bidLiquidity: 0n,
    //     bidPrice: 0n,
    // });
    //
    // const outcomeNoInfo = this.outcomeRepository.create({
    //     marketId: marketInfo.id,
    //     type: OutcomeType.No,
    //     askLiquidity: 0n,
    //     askPrice: 0n,
    //     bidLiquidity: 0n,
    //     bidPrice: 0n,
    // });
    //
    // const infos = [userInfo, marketInfo, outcomeYesInfo, outcomeNoInfo, oracleInfo];
    //
    // await this.marketRepository.manager
    //     .transaction(async manager => {
    //         await Promise.all(
    //             infos.map(async info => {
    //                 await manager.save(info);
    //             }),
    //         );
    //     })
    //     .catch(err => {
    //         this.logger.error(err);
    //         throw new BadRequestException();
    //     });
    // const marketDescriptionOnChain = `Market id: ${marketInfo.id.toString()} description: ${market.description}`;
    // await this.marketQueue.add(
    //     'requestData',
    //     {
    //         creator: userInfo.address,
    //         marketId: marketInfo.id,
    //         description: marketDescriptionOnChain,
    //     },
    //     {
    //         delay: dayjs(market.endTime * 1000).diff(dayjs()),
    //         attempts: 5,
    //         backoff: 5000,
    //     },
    // );
    // const { bytes, signature } = await this.transactionService.signAdminTransaction(
    //     await this.transactionService.buildCreateMarketTransaction(
    //         marketInfo.id,
    //         userInfo.address,
    //         marketInfo.name,
    //         marketInfo.conditions_str,
    //         marketInfo.startTime,
    //         marketInfo.endTime,
    //     ),
    // );
    //
    // const msgMetaData = await this.kafkaProducer.produce({
    //     topic: KafkaTopic.SUBMIT_TRANSACTION,
    //     messages: [
    //         {
    //             value: JSON.stringify({ txData: bytes, signature: signature }),
    //         },
    //     ],
    // });
    // this.logger.debug(msgMetaData);
    //
    // return marketInfo;
    // }

    async getOrderBook(marketId: string) {
        const marketInfo = await this.marketRepository.findOneBy({ id: marketId });
        if (!marketInfo) {
            throw new BadRequestException('Market not found');
        }

        const book = await this.matchingEngineService.getOrderBook(marketInfo.id);

        const bookArray = Object.entries(book).map(([key, liquidity]) => {
            const [side, price] = key.split('-');

            return { side, price, liquidity };
        });

        const bidYes = bookArray
            .filter(item => item.side === OrderSide.Bid)
            .filter(item => item.liquidity > 0)
            .filter(item => item.price)
            .sort((a, b) => {
                if (BigInt(a.price) < BigInt(b.price)) {
                    return 1;
                }
                if (BigInt(a.price) > BigInt(b.price)) {
                    return -1;
                }
                return 0;
            });

        const askYes = bookArray
            .filter(item => item.side === OrderSide.Ask)
            .filter(item => item.liquidity > 0)
            .filter(item => item.price)
            .sort((a, b) => {
                if (BigInt(a.price) < BigInt(b.price)) {
                    return -1;
                }
                if (BigInt(a.price) > BigInt(b.price)) {
                    return 1;
                }
                return 0;
            });

        const bidNo = askYes
            .map(item => ({ ...item, side: OrderSide.Bid, price: 1000000n - BigInt(item.price) }))
            .sort((a, b) => {
                if (BigInt(a.price) < BigInt(b.price)) {
                    return 1;
                }
                if (BigInt(a.price) > BigInt(b.price)) {
                    return -1;
                }
                return 0;
            });
        const askNo = bidYes
            .map(item => ({ ...item, side: OrderSide.Ask, price: 1000000n - BigInt(item.price) }))
            .sort((a, b) => {
                if (BigInt(a.price) < BigInt(b.price)) {
                    return -1;
                }
                if (BigInt(a.price) > BigInt(b.price)) {
                    return 1;
                }
                return 0;
            });
        return { book, bidYes, askYes, bidNo, askNo };
    }

    async getTopHolders(options: IPaginationOptions, marketId: string) {
        const outcomeInfos = await this.outcomeRepository.findBy({ marketId });

        return await Promise.all(
            outcomeInfos.map(async outcomeInfo => {
                const topHolders = await paginate<ShareEntity>(this.shareRepository, options, {
                    where: { outcomeId: outcomeInfo.id },
                    order: {
                        balance: 'desc',
                    },
                    relations: ['user'],
                });

                return {
                    outcome: outcomeInfo,
                    topHolders,
                };
            }),
        );
    }
}
