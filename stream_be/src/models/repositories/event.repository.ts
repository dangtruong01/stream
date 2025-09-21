import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '@shared/base/models/base.repository';
import { Repository } from 'typeorm';
import { EventEntity } from '@models/entities/event.entity';

export class EventRepository extends BaseRepository<EventEntity> {
    constructor(
        @InjectRepository(EventEntity)
        private repository: Repository<EventEntity>,
    ) {
        super(repository.target, repository.manager, repository.queryRunner);
    }
}
