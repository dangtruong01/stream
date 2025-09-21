import { WatchlistEntity } from '@models/entities/watchlist.entity';
import { WatchlistRepository } from '@models/repositories/watchlist.repository';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { IPaginationOptions, paginate, Pagination } from 'nestjs-typeorm-paginate';
import { EventRepository } from '@models/repositories/event.repository';

@Injectable()
export class WatchlistService {
    protected logger: Logger;
    protected configService: ConfigService;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,

        private readonly watchlistRepository: WatchlistRepository,
        private readonly eventRepository: EventRepository,
    ) {
        this.logger = this.loggerService.getLogger(WatchlistService.name);
        this.configService = configService;
    }

    public async paginate(options: IPaginationOptions, userId: string): Promise<Pagination<WatchlistEntity>> {
        return await paginate<WatchlistEntity>(this.watchlistRepository, options, {
            where: {
                userId,
            },
            relations: {
                event: true,
            },
        });
    }

    public async add(userId: string, eventId: string) {
        // Validate market existence
        const market = await this.eventRepository.findOneBy({
            id: eventId,
        });
        if (!market) {
            throw new BadRequestException('market not found');
        }

        // Check if the watchlist entry already exists
        const existingWatchlist = await this.watchlistRepository.findOne({ where: { userId, eventId } });
        if (existingWatchlist) {
            throw new BadRequestException(`Watchlist entry already exists`);
        }

        const watchlistInfo = this.watchlistRepository.create({
            userId,
            eventId,
        });

        await this.watchlistRepository.save(watchlistInfo);

        return watchlistInfo;
    }

    public async remove(userId: string, eventId: string): Promise<void> {
        // Validate market existence
        const market = await this.eventRepository.findOneBy({
            id: eventId,
        });
        if (!market) {
            throw new BadRequestException('market not found');
        }

        // Check if the watchlist entry exists
        const watchlistEntry = await this.watchlistRepository.findOne({ where: { userId, eventId } });
        if (!watchlistEntry) {
            throw new BadRequestException('Watchlist entry not found');
        }

        await this.watchlistRepository.softDelete({ userId, eventId });
    }
}
