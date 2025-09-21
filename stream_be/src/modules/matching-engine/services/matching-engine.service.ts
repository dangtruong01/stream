import { OrderEntity } from '@models/entities/order.entity';
import { log } from 'console';
import { ConfigService } from '@nestjs/config';
import { InjectRedis } from '@songkeys/nestjs-redis';
import Redis from 'ioredis';
import { Logger } from 'log4js';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { OrderBook } from '../order-book';
import { MarketRepository } from '@models/repositories/market.repository';
import { OrderRepository } from '@models/repositories/order.repository';
import { OutcomeRepository } from '@models/repositories/outcome.repository';
import { Injectable } from '@nestjs/common';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { KafkaTopic } from '@modules/consumer/constants/consumer.constant';
import { OrderSide, OrderStatus, OrderType } from '@modules/order/types/order';
import { OutcomeType } from '@modules/market/types/outcome';
import { EEnvKey } from '@constants/env.constant';
import Redlock from 'redlock';
import { RefundMessage } from '@modules/consumer/messages/refund.message';
import { BalanceChangeNote } from '@modules/user/types/balance-change.type';

export interface Trade {
    maker: OrderEntity;
    taker: OrderEntity;
    amount: bigint;
}

@Injectable()
export class MatchingEngineService {
    protected logger: Logger;
    protected configService: ConfigService;
    private readonly unit: bigint;
    private orderBooks: Map<string, OrderBook>;
    private readonly redlock: Redlock;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        @InjectRedis() private readonly redis: Redis,
        private readonly kafkaProducer: KafkaProducerService,
        private marketRepository: MarketRepository,
        private outcomeRepository: OutcomeRepository,
        private orderRepository: OrderRepository,
    ) {
        this.logger = this.loggerService.getLogger(MatchingEngineService.name);
        this.configService = configService;
        this.unit = 10n ** BigInt(this.configService.get(EEnvKey.DECIMALS));

        this.orderBooks = new Map();

        this.redlock = new Redlock([this.redis], {
            driftFactor: 0.01,
            retryDelay: 200,
            retryCount: -1,
            retryJitter: 200,
            automaticExtensionThreshold: 500,
        });

        this.init();
    }

    private getOrderBookInner(marketId: string) {
        let orderBook = this.orderBooks.get(marketId);

        if (!orderBook) {
            orderBook = new OrderBook(marketId, BigInt(this.configService.get(EEnvKey.DECIMALS)));
            this.orderBooks.set(marketId, orderBook);
        }

        return orderBook;
    }

    async init() {
        const orders = await this.orderRepository.find({
            where: {
                status: OrderStatus.Pending,
            },
            relations: ['outcome'],
        });
        for (const order of orders) {
            await this.matchOrder(order);
        }
    }

    async getOrderBook(marketId: string) {
        return this.getOrderBookInner(marketId).getOrderBook();
    }

    async matchOrder(order: OrderEntity) {
        log('matching order', order.id, order.side, order.outcome.type, order.price, order.amount);
        const outcomeInfo = await this.outcomeRepository.findOne({
            where: { id: order.outcomeId },
            relations: ['market'],
        });
        const marketInfo = outcomeInfo.market;

        order.outcome = outcomeInfo;

        const orderBook = this.getOrderBookInner(marketInfo.id);
        const matches = orderBook.matchOrder(order);
        const orderbookPrice = orderBook.getPrice();
        const oppositeOutcomeInfo = await this.outcomeRepository.findOne({
            where: {
                marketId: marketInfo.id,
                type: outcomeInfo.type == OutcomeType.Yes ? OutcomeType.No : OutcomeType.Yes,
            },
        });

        const askPrice = orderbookPrice[`${OrderSide.Ask}-${outcomeInfo.type}`];
        const bidPrice = orderbookPrice[`${OrderSide.Bid}-${outcomeInfo.type}`];
        const oppAskPrice = orderbookPrice[`${OrderSide.Ask}-${oppositeOutcomeInfo.type}`];
        const oppBidPrice = orderbookPrice[`${OrderSide.Bid}-${oppositeOutcomeInfo.type}`];

        this.logger.debug(askPrice, bidPrice, oppAskPrice, oppBidPrice);

        outcomeInfo.askPrice = bidPrice;
        outcomeInfo.bidPrice = askPrice;
        oppositeOutcomeInfo.askPrice = oppBidPrice;
        oppositeOutcomeInfo.bidPrice = oppAskPrice;

        for (const matchedOrder of matches.matchedOrders) {
            if (order.outcomeId == matchedOrder.order.outcomeId) {
                outcomeInfo.lastPrice = matchedOrder.price;
            } else {
                oppositeOutcomeInfo.lastPrice = matchedOrder.price;
                outcomeInfo.lastPrice = 1000000n - matchedOrder.price;

                this.logger.debug('last price', outcomeInfo.lastPrice, oppositeOutcomeInfo.lastPrice);
            }
        }

        await this.outcomeRepository.save([outcomeInfo, oppositeOutcomeInfo]);

        if (outcomeInfo.type == OutcomeType.Yes) {
            marketInfo.lastYesPrice = outcomeInfo.lastPrice;
            marketInfo.lastNoPrice = oppositeOutcomeInfo.lastPrice;
        } else {
            marketInfo.lastYesPrice = oppositeOutcomeInfo.lastPrice;
            marketInfo.lastNoPrice = outcomeInfo.lastPrice;
        }

        if (outcomeInfo.type == OutcomeType.Yes) {
            const yesSpread = outcomeInfo.bidPrice - outcomeInfo.askPrice;
            if (yesSpread > 100000n || outcomeInfo.bidPrice == 0n) {
                marketInfo.yesPrice = marketInfo.lastYesPrice;
            } else {
                marketInfo.yesPrice = yesSpread / 2n + outcomeInfo.askPrice;
            }

            const noSpread = oppositeOutcomeInfo.bidPrice - oppositeOutcomeInfo.askPrice;

            if (noSpread > 100000n || oppositeOutcomeInfo.bidPrice == 0n) {
                marketInfo.noPrice = marketInfo.lastNoPrice;
            } else {
                marketInfo.noPrice = noSpread / 2n + oppositeOutcomeInfo.askPrice;
            }
        } else {
            const yesSpread = oppositeOutcomeInfo.bidPrice - oppositeOutcomeInfo.askPrice;
            if (yesSpread > 100000n || oppositeOutcomeInfo.bidPrice == 0n) {
                marketInfo.yesPrice = marketInfo.lastYesPrice;
            } else {
                marketInfo.yesPrice = yesSpread / 2n + oppositeOutcomeInfo.askPrice;
            }

            const noSpread = outcomeInfo.bidPrice - outcomeInfo.askPrice;

            if (noSpread > 100000n || outcomeInfo.bidPrice == 0n) {
                marketInfo.noPrice = marketInfo.lastNoPrice;
            } else {
                marketInfo.noPrice = noSpread / 2n + outcomeInfo.askPrice;
            }
        }

        await this.marketRepository.save(marketInfo);
        if (matches.matchedOrders.length == 0) {
            if (order.type == OrderType.FOK) {
                order.status = OrderStatus.Cancelled;
                await this.orderRepository.save(order);
                const msgMetadata = await this.kafkaProducer.produce({
                    topic: KafkaTopic.REFUND,
                    messages: [
                        {
                            value: JSON.stringify({
                                userId: order.userId,
                                amount: (order.price * (this.unit + order.slippage) * order.amount) / this.unit,
                                note: BalanceChangeNote.Canceled,
                            } as RefundMessage),
                        },
                    ],
                });

                this.logger.debug(msgMetadata);
            }
            return;
        }

        const msgMetadata = await this.kafkaProducer.produce({
            topic: KafkaTopic.EXECUTE_TRADE,
            messages: [
                {
                    value: JSON.stringify(matches),
                },
            ],
        });
        this.logger.debug('matches', msgMetadata);
    }

    async cancelOrder(order: OrderEntity) {
        log('cancel order', order.id);
        const orderBook = this.getOrderBookInner(order.outcome.marketId);
        orderBook.cancelOrder(order);
        // refund
        const refundAmount = (order.amount - order.fullfilled) * order.price;
        const msgMetadata = await this.kafkaProducer.produce({
            topic: KafkaTopic.REFUND,
            messages: [
                {
                    value: JSON.stringify({
                        userId: order.userId,
                        amount: refundAmount,
                        note: BalanceChangeNote.Canceled,
                    } as RefundMessage),
                },
            ],
        });

        this.logger.debug(msgMetadata);
    }
}
