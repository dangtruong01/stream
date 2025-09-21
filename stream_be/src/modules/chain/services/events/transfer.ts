import { Log } from 'ethers';
import { EventProcessor } from './event-processor';
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { NotificationType } from '@modules/notification/types/notification';
import { OrderRepository } from '@models/repositories/order.repository';
import { ShareRepository } from '@models/repositories/share.repository';
import { UserRepository } from '@models/repositories/user.repository';
import { TradeRepository } from '@models/repositories/trade.repository';

@Injectable()
export class TransferEventProcessor extends EventProcessor {
    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        protected kafkaProducer: KafkaProducerService,

        private readonly userRepository: UserRepository,
        private readonly orderRepository: OrderRepository,
        private readonly shareRepository: ShareRepository,
        private readonly tradeRepository: TradeRepository,
    ) {
        super(loggerService, configService, kafkaProducer);
    }

    async process(event: Log) {
        const { maker_order_id: makerOrderId, taker_order_id: takerOrderId, amount } = event.parsedJson as any;

        let tradeInfo = await this.tradeRepository.findOneBy({
            makerOrderId,
            takerOrderId,
        });

        // TODO: improve later, this is a temporary fix
        if (!tradeInfo) {
            tradeInfo = await this.tradeRepository.findOneBy({
                makerOrderId: takerOrderId,
                takerOrderId: makerOrderId,
            });
        }

        const [makerOrderInfo, takerOrderInfo] = await Promise.all([
            this.orderRepository.findOneBy({
                id: makerOrderId,
            }),
            this.orderRepository.findOneBy({
                id: takerOrderId,
            }),
        ]);

        await this.shareRepository.manager.transaction(async manager => {
            const makerUserInfo = await this.userRepository.findOneBy({
                id: makerOrderInfo.userId,
            });

            // TODO: check if this is correct
            makerUserInfo.addBalance(BigInt(amount) * tradeInfo.makerPrice);

            let takerShareInfo = await this.shareRepository.findOneBy({
                userId: takerOrderInfo.userId,
                outcomeId: takerOrderInfo.outcomeId,
            });
            if (!takerShareInfo) {
                takerShareInfo = this.shareRepository.create({
                    userId: takerOrderInfo.userId,
                    outcomeId: takerOrderInfo.outcomeId,
                });
            }

            takerShareInfo.addBalance(BigInt(amount), tradeInfo.takerPrice);

            await manager.save(makerUserInfo);
            await manager.save(takerShareInfo);
        });

        await this.createNotification([
            {
                userId: makerOrderInfo.userId,
                type: NotificationType.OrderExecuted,
                message: `You have transferred ${amount} from your account`,
                data: {
                    amount: amount,
                    type: 'send',
                    orderId: makerOrderId,
                },
            },
            {
                userId: takerOrderInfo.userId,
                type: NotificationType.OrderExecuted,
                message: `You have received ${amount} to your account`,
                data: {
                    amount: amount,
                    type: 'receive',
                    orderId: takerOrderId,
                },
            },
        ]);
    }
}
