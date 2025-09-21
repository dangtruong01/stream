import { TradeRepository } from '@models/repositories/trade.repository';
import { Match } from '@modules/matching-engine/order-book';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { InjectRedis } from '@songkeys/nestjs-redis';
import Redis from 'ioredis';
import { Logger } from 'log4js';
import { OrderSide, OrderStatus, OrderType } from '../types/order';
import { KafkaTopic } from '@modules/consumer/constants/consumer.constant';
import { TransactionService } from '@modules/chain/services/transaction.service';
import { TradeStatus, TradeType } from '../types/trade';
import { UserRepository } from '@models/repositories/user.repository';
import { OutcomeType } from '@modules/market/types/outcome';
import { MarketRepository } from '@models/repositories/market.repository';
import { EEnvKey } from '@constants/env.constant';
import { SubmitTransactionMessage } from '@modules/consumer/messages/submit-transaction.message';

export class TradeService {
    protected logger: Logger;
    protected configService: ConfigService;

    private readonly unit: bigint;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        @InjectRedis() private readonly redis: Redis,

        private readonly kafkaProducer: KafkaProducerService,
        private readonly transactionService: TransactionService,

        private readonly tradeRepository: TradeRepository,
        private readonly userRepository: UserRepository,
        private readonly marketRepository: MarketRepository,
    ) {
        this.logger = this.loggerService.getLogger(TradeService.name);
        this.configService = configService;

        this.unit = 10n ** BigInt(this.configService.get(EEnvKey.DECIMALS));
    }

    public async executeTrade(matches: Match) {
        const order = matches.order;

        const trades = [];

        await this.tradeRepository.manager.transaction(async manager => {
            await Promise.all(
                matches.matchedOrders.map(async matchedOrder => {
                    let tradeType: TradeType;
                    let assetType: boolean;
                    if (matchedOrder.order.outcome.type == order.outcome.type) {
                        tradeType = TradeType.Transfer;
                        assetType = order.outcome.type == OutcomeType.Yes ? true : false;
                    } else {
                        tradeType = order.side == OrderSide.Bid ? TradeType.Mint : TradeType.Merge;
                        assetType = true;
                    }

                    const trade = this.tradeRepository.create({
                        makerOrderId: matchedOrder.order.id,
                        takerOrderId: order.id,
                        makerPrice: matchedOrder.price,
                        takerPrice:
                            matchedOrder.order.side == order.side ? this.unit - matchedOrder.price : matchedOrder.price,
                        amount: matchedOrder.amount,
                        price: matchedOrder.price,
                        type: tradeType,
                        status: TradeStatus.Pending,
                    });

                    await manager.save(trade);

                    if (matchedOrder.order.amount === matchedOrder.order.fullfilled) {
                        matchedOrder.order.status = OrderStatus.Filled;
                    }
                    await manager.save(matchedOrder.order);

                    if (order.amount === order.fullfilled) {
                        order.status = OrderStatus.Filled;
                    } else if (order.type == OrderType.FOK) {
                        order.status = OrderStatus.Filled;
                    }
                    await manager.save(order);

                    const maker = await this.userRepository.findOneBy({ id: matchedOrder.order.userId });
                    const makerAddress = maker.address;
                    const taker = await this.userRepository.findOneBy({ id: order.userId });
                    const takerAddress = taker.address;

                    // TODO: refund depend on actual matched price

                    const marketInfo = await this.marketRepository.findOneBy({ id: matchedOrder.order.marketId });

                    marketInfo.volume += matchedOrder.amount * matchedOrder.price;
                    marketInfo.tradeCount += 1n;

                    await manager.save(marketInfo);

                    if (maker.id == taker.id) {
                        maker.volume += trade.amount * trade.makerPrice;
                        maker.volume += trade.amount * trade.takerPrice;
                        await manager.save([maker]);
                    } else {
                        maker.volume += trade.amount * trade.makerPrice;
                        taker.volume += trade.amount * trade.takerPrice;
                        await manager.save([maker, taker]);
                    }

                    const msgMetaDataAnalytic = await this.kafkaProducer.produce({
                        topic: KafkaTopic.ANALYSE_TRADE,
                        messages: [
                            {
                                value: JSON.stringify({
                                    userId: maker.id,
                                    amount: matchedOrder.amount * matchedOrder.price,
                                }),
                            },
                            {
                                value: JSON.stringify({
                                    userId: taker.id,
                                    amount: matchedOrder.amount * matchedOrder.price,
                                }),
                            },
                        ],
                    });

                    this.logger.debug(msgMetaDataAnalytic);

                    // TODO: improve this stupid switch case to generate trade transaction data
                    switch (tradeType) {
                        case TradeType.Transfer:
                            if (order.side == OrderSide.Bid) {
                                trades.push({
                                    marketId: marketInfo.onchainId,
                                    tradeId: trade.id,
                                    makerOrderId: matchedOrder.order.id,
                                    maker: makerAddress,
                                    makerAmount: matchedOrder.amount,
                                    takerOrderId: order.id,
                                    taker: takerAddress,
                                    takeAmount: matchedOrder.amount,
                                    tradeType,
                                    assetType,
                                    price: trade.price
                                });
                            } else {
                                trades.push({
                                    marketId: marketInfo.onchainId,
                                    tradeId: trade.id,
                                    makerOrderId: order.id,
                                    maker: takerAddress,
                                    makerAmount: matchedOrder.amount,
                                    takerOrderId: matchedOrder.order.id,
                                    taker: makerAddress,
                                    takeAmount: matchedOrder.amount,
                                    tradeType,
                                    assetType,
                                    price: trade.price
                                });
                            }

                            break;
                        case TradeType.Mint:
                        case TradeType.Merge:
                            if (order.outcome.type == OutcomeType.Yes) {
                                trades.push({
                                    marketId: marketInfo.onchainId,
                                    tradeId: trade.id,
                                    makerOrderId: order.id,
                                    maker: takerAddress,
                                    makerAmount: matchedOrder.amount,
                                    takerOrderId: matchedOrder.order.id,
                                    taker: makerAddress,
                                    takeAmount: matchedOrder.amount,
                                    tradeType,
                                    assetType,
                                    price: trade.price
                                });
                            } else {
                                trades.push({
                                    marketId: marketInfo.onchainId,
                                    tradeId: trade.id,
                                    makerOrderId: matchedOrder.order.id,
                                    maker: makerAddress,
                                    makerAmount: matchedOrder.amount,
                                    takerOrderId: order.id,
                                    taker: takerAddress,
                                    takeAmount: matchedOrder.amount,
                                    tradeType,
                                    assetType,
                                    price: trade.price
                                });
                            }
                            break;
                    }
                }),
            );
        });

        this.logger.info('trade executed', trades);

        const { bytes, signature } = await this.transactionService.signAdminTransaction(
            await this.transactionService.buildExecuteTradeTransaction(trades),
        );

        const msg: SubmitTransactionMessage = {
            txData: {
                bytes,
                signatures: [signature],
            },
            built: true,
        };

        const msgMetaData = await this.kafkaProducer.produce({
            topic: KafkaTopic.SUBMIT_TRANSACTION,
            messages: [
                {
                    value: JSON.stringify(msg),
                },
            ],
        });

        this.logger.debug(msgMetaData);
    }
}
