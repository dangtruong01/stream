import { ShareEntity } from '@models/entities/share.entity';
import { ShareRepository } from '@models/repositories/share.repository';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { InjectRedis } from '@songkeys/nestjs-redis';
import Redis from 'ioredis';
import { Logger } from 'log4js';
import { IPaginationOptions, paginate, Pagination } from 'nestjs-typeorm-paginate';
import { MoreThan } from 'typeorm';

@Injectable()
export class ShareService {
    protected logger: Logger;
    protected configService: ConfigService;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        @InjectRedis() private readonly redis: Redis,
        private readonly shareRepository: ShareRepository,
    ) {
        this.logger = this.loggerService.getLogger(ShareService.name);
        this.configService = configService;
    }

    public async paginate(options: IPaginationOptions, userId: string): Promise<Pagination<ShareEntity>> {
        return await paginate<ShareEntity>(this.shareRepository, options, {
            where: {
                userId,
                balance: MoreThan(0n),
            },
            relations: {
                outcome: {
                    market: true,
                },
            },
        });
    }

    public async getShare(marketId: string, userId: string): Promise<ShareEntity[]> {
        return await this.shareRepository.find({
            where: {
                userId,
                outcome: {
                    marketId,
                },
            },
            relations: {
                outcome: {
                    market: {
                        event: true,
                    },
                },
            },
        });
    }
}
