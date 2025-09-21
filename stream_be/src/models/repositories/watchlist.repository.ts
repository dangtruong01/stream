import { WatchlistEntity } from '@models/entities/watchlist.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '@shared/base/models/base.repository';
import { Repository } from 'typeorm';

export class WatchlistRepository extends BaseRepository<WatchlistEntity> {
    constructor(
        @InjectRepository(WatchlistEntity)
        private repository: Repository<WatchlistEntity>,
    ) {
        super(repository.target, repository.manager, repository.queryRunner);
    }
}
