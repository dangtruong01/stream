import { WinrateEntity } from '@models/entities/winrate.entity';
import { Repository } from 'typeorm';
import { BaseRepository } from '@shared/base/models/base.repository';
import { InjectRepository } from '@nestjs/typeorm';

export class WinrateRepository extends BaseRepository<WinrateEntity> {
    constructor(
        @InjectRepository(WinrateEntity)
        private repository: Repository<WinrateEntity>,
    ) {
        super(repository.target, repository.manager, repository.queryRunner);
    }
}
