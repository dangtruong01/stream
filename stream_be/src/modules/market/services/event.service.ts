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
import { OutcomeType } from '../types/outcome';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { KafkaTopic } from '@modules/consumer/constants/consumer.constant';
import { UserEntity } from '@models/entities/user.entity';
import { TransactionService } from '@modules/chain/services/transaction.service';
import { EEnvKey } from '@constants/env.constant';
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
import { EventRepository } from '@models/repositories/event.repository';
import { EventEntity } from '@models/entities/event.entity';
import { CreateEventRequestDto } from '@modules/market/dtos/create-event.dto';
import { SubmitTransactionMessage, TransactionType } from '@modules/consumer/messages/submit-transaction.message';
import { EventType } from '@modules/market/types/event';

export class EventService {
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
        private eventRepository: EventRepository,
    ) {
        this.logger = this.loggerService.getLogger(EventService.name);
        this.configService = configService;
    }

    // TODO: Improve filter of this method
    public async paginate(
        options: IPaginationOptions,
        filters: { name?: string; categories?: string; userId?: string },
    ): Promise<Pagination<EventEntity>> {
        const queryBuilder = this.eventRepository.createQueryBuilder('event');

        if (filters.name) {
            queryBuilder.andWhere('event.name LIKE :name', { name: `%${filters.name}%` });
        }

        if (filters.categories) {
            const categoryNames = filters.categories.split(',').map(name => name.trim());
            categoryNames.forEach((category, index) => {
                queryBuilder.andWhere(`FIND_IN_SET(:category${index}, event.category)`, {
                    [`category${index}`]: category,
                });
            });
        }

        if (filters.userId) {
            queryBuilder.andWhere('event.userId = :userId', { userId: filters.userId });
        }
        queryBuilder.andWhere({
            isActive: true,
        });

        return await paginate<EventEntity>(queryBuilder, options);
    }

    public async popular(options: IPaginationOptions, categories?: string): Promise<Pagination<EventEntity>> {
        const queryBuilder = this.eventRepository.createQueryBuilder('event');

        if (categories) {
            const categoryNames = categories.split(',').map(name => name.trim());
            categoryNames.forEach((category, index) => {
                queryBuilder.andWhere(`FIND_IN_SET(:category${index}, event.category)`, {
                    [`category${index}`]: category,
                });
            });
        }
        queryBuilder.orderBy('event.volume', 'DESC');
        queryBuilder.andWhere('event.isActive = 1');
        queryBuilder.andWhere('event.endTime > :now', { now: dayjs().unix() });

        return await paginate<EventEntity>(queryBuilder, options);
    }

    async search(name: string) {
        return await this.eventRepository
            .createQueryBuilder()
            .select()
            .where(`MATCH(name) AGAINST ('${name}' IN NATURAL LANGUAGE MODE)`)
            .getMany();
    }

    async find(condition: FindOptionsWhere<MarketEntity>) {
        try {
            return await this.eventRepository.findOne({
                where: condition,
                relations: ['markets'],
            });
        } catch (err) {
            this.logger.error(err);
            throw new BadRequestException();
        }
    }

    public async create(userInfo: UserEntity, event: CreateEventRequestDto): Promise<EventEntity> {
        if (dayjs.unix(event.endTime).isBefore(dayjs().unix())) {
            throw new BadRequestException('Invalid end time');
        }

        const infos = [];

        const eventInfo = this.eventRepository.create({
            ...event,
            type: event.type,
            payoutTime: dayjs.unix(event.endTime).add(3, 'day').unix(),
            conditions_str: event.conditions,
            userId: userInfo.id,
            isActive: true,
        });

        switch (event.type) {
            case EventType.Single: {
                event.markets = [
                    {
                        name: event.name,
                        condition: event.conditions,
                        image: event.image,
                    },
                ];
                break;
            }
            case EventType.Multiple: {
                if (event.markets.length < 2) {
                    throw new BadRequestException('Multiple event must have at least 2');
                }
                break;
            }
        }

        infos.push(eventInfo);
        const marketNames = [];
        const marketIds = [];
        for (const market of event.markets) {
            // TODO: add more property to market entity
            const marketInfo = this.marketRepository.create({
                name: market.name,
                conditions_str: market.condition,
                image: market.image,
                startTime: event.startTime,
                endTime: event.endTime,
                payoutTime: dayjs.unix(event.endTime).add(3, 'day').unix(),
                eventId: eventInfo.id,
                userId: userInfo.id,
                collateralToken: eventInfo.collateralToken,
            });
            marketNames.push(marketInfo.name);
            marketIds.push(marketInfo.id);

            // const questionId = this.oracleServices.calculateQuestionId(marketInfo.id);

            // const oracleInfo = this.oracleRepository.create({
            //     marketId: marketInfo.id,
            //     questionId: questionId,
            // });

            const outcomeYesInfo = this.outcomeRepository.create({
                marketId: marketInfo.id,
                type: OutcomeType.Yes,
                askLiquidity: 0n,
                askPrice: 0n,
                bidLiquidity: 0n,
                bidPrice: 0n,
            });

            const outcomeNoInfo = this.outcomeRepository.create({
                marketId: marketInfo.id,
                type: OutcomeType.No,
                askLiquidity: 0n,
                askPrice: 0n,
                bidLiquidity: 0n,
                bidPrice: 0n,
            });

            infos.push(
                // oracleInfo,
                marketInfo,
                outcomeYesInfo,
                outcomeNoInfo,
            );

            // TODO: need to improve this fucking add jobs loop
            // const marketDescriptionOnChain = `Market id: ${marketInfo.id.toString()} description: ${event.description}`;
            // await this.marketQueue.add(
            //     'requestData',
            //     {
            //         creator: userInfo.address,
            //         marketId: marketInfo.id,
            //         description: marketDescriptionOnChain,
            //     },
            //     {
            //         delay: dayjs(event.endTime * 1000).diff(dayjs()),
            //         attempts: 5,
            //         backoff: 5000,
            //     },
            // );
        }


            const msg: SubmitTransactionMessage = {
                txData: {
                    type: TransactionType.CreateMarket,
                    data: {
                        id: marketIds,
                        creator: userInfo.address,
                        name: marketNames,
                        condition: infos[0].conditions_str,
                        start_time: infos[0].startTime,
                        end_time: infos[0].endTime,
                    },
                },
                built: false,
            };

            console.log(JSON.stringify(msg));

            const msgMetaData = await this.kafkaProducer.produce({
                topic: KafkaTopic.SUBMIT_TRANSACTION,
                messages: [
                    {
                        value: JSON.stringify(msg),
                    },
                ],
            });
            this.logger.debug(msgMetaData);


        userInfo.reduceBalance(BigInt(this.configService.get(EEnvKey.FEE_CREATE_MARKET)));

        infos.push(userInfo);

        await this.eventRepository.manager
            .transaction(async manager => {
                await Promise.all(
                    infos.map(async info => {
                        await manager.save(info);
                    }),
                );
            })
            .catch(err => {
                this.logger.error(err);
                throw new BadRequestException();
            });

        return eventInfo;
    }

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
