import { Log } from 'ethers';
import { EventProcessor } from './event-processor';
import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { KafkaProducerService } from '@shared/modules/kafka/services/kafka-producer.service';
import { UserRepository } from '@models/repositories/user.repository';
import { NotificationType } from '@modules/notification/types/notification';
import { OrderRepository } from '@models/repositories/order.repository';
import { ShareRepository } from '@models/repositories/share.repository';

@Injectable()
export class MergeEventProcessor extends EventProcessor {
    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        protected kafkaProducer: KafkaProducerService,

        private readonly userRepository: UserRepository,
        private readonly orderRepository: OrderRepository,
        private readonly shareRepository: ShareRepository,
    ) {
        super(loggerService, configService, kafkaProducer);
    }

    async process(event: Log) {
        this.logger.info('Merge event processed: ', event);
        const {
            order_id_yes: orderYesId,
            order_id_no: orderNoId,
            amount_yes: amountYes,
            amount_no: amountNo,
        } = event.parsedJson as any;

        const [orderYesInfo, orderNoInfo] = await Promise.all([
            this.orderRepository.findOneBy({
                id: orderYesId,
            }),
            this.orderRepository.findOneBy({
                id: orderNoId,
            }),
        ]);

        const [userYes, userNo] = await Promise.all([
            this.userRepository.findOneBy({
                id: orderYesInfo.userId,
            }),
            this.shareRepository.findOneBy({
                id: orderNoInfo.userId,
            }),
        ]);
        this.logger.debug(userYes, userNo);

        // TODO: improve adding balance to userYes and userNo
        const [userYesInfo, userNoInfo] = await Promise.all([
            this.userRepository.findOneBy({ id: orderYesInfo.userId }),
            this.userRepository.findOneBy({ id: orderNoInfo.userId }),
        ]);

        // TODO: check if this is correct
        userYesInfo.addBalance(BigInt(amountYes) * orderYesInfo.price);
        userNoInfo.addBalance(BigInt(amountNo) * orderNoInfo.price);

        await this.userRepository.manager.transaction(async manager => {
            await manager.save(userYesInfo);
            await manager.save(userNoInfo);
        });

        await this.createNotification([
            {
                userId: orderNoInfo.userId,
                type: NotificationType.OrderExecuted,
                message: `You have burned ${amountNo} from your account`,
                data: {
                    amount: amountNo,
                    outcomeId: orderNoInfo.outcomeId,
                    orderId: orderNoId,
                },
            },
            {
                userId: orderYesInfo.userId,
                type: NotificationType.OrderExecuted,
                message: `You have burned ${amountYes} from your account`,
                data: {
                    amount: amountYes,
                    type: orderYesInfo.outcomeId,
                    orderId: orderYesId,
                },
            },
        ]);
    }
}
