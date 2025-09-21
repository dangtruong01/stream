import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '@shared/base/models/base.entity';
import { EventEntity } from '@models/entities/event.entity';

@Entity({ name: 'watchlist' })
export class WatchlistEntity extends BaseEntity {
    @Column({ type: 'varchar' })
    userId: string;

    @Column({ type: 'varchar' })
    eventId: string;

    @ManyToOne(() => EventEntity, { createForeignKeyConstraints: false })
    event: EventEntity;
}
