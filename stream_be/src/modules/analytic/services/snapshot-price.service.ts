import { SnapshotPriceEntity } from '@models/entities/snapshot-price.entity';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { InjectRedis } from '@songkeys/nestjs-redis';
import Redis from 'ioredis';
import { Logger } from 'log4js';
import { SnapshotTime } from '../types/snapshot.type';
import { SnapshotPriceRepository } from '@models/repositories/snapshot-price.repository';
import { Between } from 'typeorm';
import dayjs from 'dayjs';
import { MarketRepository } from '@models/repositories/market.repository';

@Injectable()
export class SnapshotPriceService {
    protected logger: Logger;
    protected configService: ConfigService;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        @InjectRedis() private readonly redis: Redis,

        private readonly marketRepository: MarketRepository,
        private readonly snapshotPriceRepository: SnapshotPriceRepository,
    ) {
        this.logger = this.loggerService.getLogger(SnapshotPriceService.name);
        this.configService = configService;
    }

    async snapshotPrice(snapshotInfo: SnapshotPriceEntity) {
        switch (snapshotInfo.snapshotTime) {
            case SnapshotTime.OneMinute: {
                const market = await this.marketRepository.findOneBy({
                    id: snapshotInfo.marketId,
                });

                snapshotInfo.yesPrice = market.yesPrice;
                snapshotInfo.noPrice = market.noPrice;
                break;
            }
            case SnapshotTime.ThirtyMinutes: {
                const dt = dayjs.unix(snapshotInfo.timestamp);
                const last = dt.subtract(30, 'minute').unix();

                const highestPrice = await this.getHighestPrice(snapshotInfo.marketId, last, snapshotInfo.timestamp);
                snapshotInfo.yesPrice = highestPrice.yesPrice;
                snapshotInfo.noPrice = highestPrice.noPrice;
                break;
            }
            case SnapshotTime.OneHour: {
                const dt = dayjs.unix(snapshotInfo.timestamp);
                const last = dt.subtract(1, 'hour').unix();

                const highestPrice = await this.getHighestPrice(snapshotInfo.marketId, last, snapshotInfo.timestamp);
                snapshotInfo.yesPrice = highestPrice.yesPrice;
                snapshotInfo.noPrice = highestPrice.noPrice;
                break;
            }
            case SnapshotTime.FourHours: {
                const dt = dayjs.unix(snapshotInfo.timestamp);
                const last = dt.subtract(4, 'hour').unix();

                const highestPrice = await this.getHighestPrice(snapshotInfo.marketId, last, snapshotInfo.timestamp);
                snapshotInfo.yesPrice = highestPrice.yesPrice;
                snapshotInfo.noPrice = highestPrice.noPrice;
                break;
            }

            case SnapshotTime.OneDay: {
                const dt = dayjs.unix(snapshotInfo.timestamp);
                const last = dt.subtract(1, 'day').unix();

                const highestPrice = await this.getHighestPrice(snapshotInfo.marketId, last, snapshotInfo.timestamp);
                snapshotInfo.yesPrice = highestPrice.yesPrice;
                snapshotInfo.noPrice = highestPrice.noPrice;
                break;
            }
            case SnapshotTime.OneWeek: {
                const dt = dayjs.unix(snapshotInfo.timestamp);
                const last = dt.subtract(1, 'week').unix();

                const highestPrice = await this.getHighestPrice(snapshotInfo.marketId, last, snapshotInfo.timestamp);
                snapshotInfo.yesPrice = highestPrice.yesPrice;
                snapshotInfo.noPrice = highestPrice.noPrice;
                break;
            }

            case SnapshotTime.OneMonth: {
                const dt = dayjs.unix(snapshotInfo.timestamp);
                const last = dt.subtract(1, 'month').unix();

                const highestPrice = await this.getHighestPrice(snapshotInfo.marketId, last, snapshotInfo.timestamp);
                snapshotInfo.yesPrice = highestPrice.yesPrice;
                snapshotInfo.noPrice = highestPrice.noPrice;
                break;
            }
        }

        if (snapshotInfo.yesPrice == 0n && snapshotInfo.noPrice == 0n) {
            return;
        }

        await this.snapshotPriceRepository.save(snapshotInfo);
    }

    private async getHighestPrice(marketId: string, start: number, end: number) {
        const highestYesSnapshot = await this.snapshotPriceRepository.findOne({
            where: {
                snapshotTime: SnapshotTime.OneMinute,
                marketId: marketId,
                timestamp: Between(start, end),
            },
            order: {
                yesPrice: 'DESC',
            },
        });

        const highestNoSnapshot = await this.snapshotPriceRepository.findOne({
            where: {
                snapshotTime: SnapshotTime.OneMinute,
                marketId: marketId,
                timestamp: Between(start, end),
            },
            order: {
                noPrice: 'DESC',
            },
        });

        const yesPrice = highestYesSnapshot ? highestYesSnapshot.yesPrice || 0n : 0n;
        const noPrice = highestNoSnapshot ? highestNoSnapshot.noPrice || 0n : 0n;

        return { yesPrice, noPrice };
    }
}
