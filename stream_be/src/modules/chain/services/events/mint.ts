import { Log } from 'ethers';
import { EventProcessor } from './event-processor';
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { NotificationType } from '@modules/notification/types/notification';
import { OrderRepository } from '@models/repositories/order.repository';
import { ShareRepository } from '@models/repositories/share.repository';
import { TradeRepository } from '@models/repositories/trade.repository';

@Injectable()
export class MintEventProcessor extends EventProcessor {
    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        protected kafkaProducer: KafkaProducerService,

        private readonly orderRepository: OrderRepository,
        private readonly shareRepository: ShareRepository,
        private readonly tradeRepository: TradeRepository,
    ) {
        super(loggerService, configService, kafkaProducer);
    }

    async process(event: Log) {
        const {
            amount_yes: amountYes,
            order_id_yes: orderIdYes,
            order_id_no: orderIdNo,
            amount_no: amountNo,
        } = event.parsedJson as any;

        const orderYesInfo = await this.orderRepository.findOneBy({
            id: orderIdYes,
        });

        const orderNoInfo = await this.orderRepository.findOneBy({
            id: orderIdNo,
        });

        let tradeInfo = await this.tradeRepository.findOneBy({
            makerOrderId: orderIdYes,
            takerOrderId: orderIdNo,
        });

        if (!tradeInfo) {
            tradeInfo = await this.tradeRepository.findOneBy({
                makerOrderId: orderIdNo,
                takerOrderId: orderIdYes,
            });
        }

        let shareYesInfo = await this.shareRepository.findOneBy({
            outcomeId: orderYesInfo.outcomeId,
            userId: orderYesInfo.userId,
        });

        if (!shareYesInfo) {
            shareYesInfo = this.shareRepository.create({
                userId: orderYesInfo.userId,
                outcomeId: orderYesInfo.outcomeId,
            });
        }

        shareYesInfo.addBalance(
            BigInt(amountYes),
            tradeInfo.makerOrderId === orderIdYes ? tradeInfo.makerPrice : tradeInfo.takerPrice,
        );

        let shareNoInfo = await this.shareRepository.findOneBy({
            outcomeId: orderNoInfo.outcomeId,
            userId: orderNoInfo.userId,
        });

        if (!shareNoInfo) {
            shareNoInfo = this.shareRepository.create({
                userId: orderNoInfo.userId,
                outcomeId: orderNoInfo.outcomeId,
            });
        }

        shareNoInfo.addBalance(
            BigInt(amountNo),
            tradeInfo.takerOrderId === orderIdNo ? tradeInfo.takerPrice : tradeInfo.makerPrice,
        );

        await this.shareRepository.save([shareYesInfo, shareNoInfo]);

        await this.createNotification([
            {
                userId: orderYesInfo.userId,
                type: NotificationType.OrderExecuted,
                message: `You have minted ${amountYes} to your account`,
                data: {
                    amountYes,
                    outcomeId: orderYesInfo.outcomeId,
                    orderIdYes,
                },
            },
            {
                userId: orderNoInfo.userId,
                type: NotificationType.OrderExecuted,
                message: `You have minted ${amountNo} to your account`,
                data: {
                    amountNo,
                    outcomeId: orderNoInfo.outcomeId,
                    orderIdNo,
                },
            },
        ]);
    }
}
