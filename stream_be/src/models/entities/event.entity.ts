import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '@shared/base/models/base.entity';
import { MarketEntity } from '@models/entities/market.entity';
import { bigint, transformBigInt } from '@shared/decorators/transformers/big-int.transformer';
import { Transform } from 'class-transformer';
import { EventType, Source } from '@modules/market/types/event';

@Entity({ name: 'event' })
export class EventEntity extends BaseEntity {
    @Index({ fulltext: true })
    @Column({ type: 'varchar' })
    public name: string;

    @Column({ type: 'text', nullable: true })
    image?: string;

    @Column({ type: 'simple-array', nullable: true })
    category?: string[];

    @Column({ type: 'text', nullable: true })
    description?: string;

    @OneToMany(() => MarketEntity, market => market.event, { createForeignKeyConstraints: false })
    public markets: MarketEntity[];

    @Column({ type: 'varchar' })
    userId: string;

    @Column({ type: 'int' })
    startTime: number;

    @Column({ type: 'int' })
    endTime: number;

    @Column({ type: 'int' })
    payoutTime: number;

    @Column({ type: 'boolean', default: false })
    isActive: boolean;

    @Column({ type: 'varchar' })
    collateralToken: string;

    @Column({ type: 'text' })
    conditions_str: string;

    @Column({ type: 'json', nullable: true })
    sources?: Source[];

    @Column({ type: 'varchar', nullable: true })
    transactionHash?: string;

    @Column({ type: 'bigint', transformer: bigint })
    @Transform(transformBigInt)
    volume: bigint = 0n;

    @Column({ type: 'bigint', transformer: bigint })
    @Transform(transformBigInt)
    tradeCount: bigint = 0n;

    @Column({ type: 'enum', enum: EventType, default: EventType.Single })
    public type: EventType;
}
