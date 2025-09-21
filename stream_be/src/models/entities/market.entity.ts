import { Column, Entity, Index, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '@shared/base/models/base.entity';
import { OutcomeEntity } from './outcome.entity';
import { bigint, transformBigInt } from '@shared/decorators/transformers/big-int.transformer';
import { Transform } from 'class-transformer';
import { EventEntity } from '@models/entities/event.entity';
import { Source } from '@modules/market/types/event';

@Entity({ name: 'market' })
export class MarketEntity extends BaseEntity {
    @Index({ fulltext: true })
    @Column({ type: 'varchar' })
    name: string;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({ type: 'text', nullable: true })
    image?: string;

    @Column({ type: 'varchar' })
    userId: string;

    @Column({ type: 'varchar' })
    eventId: string;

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

    @OneToMany(() => OutcomeEntity, outcome => outcome.market, { createForeignKeyConstraints: false })
    outcomes: OutcomeEntity[];

    @Column({ type: 'text' })
    conditions_str: string;

    @Column({ type: 'json', nullable: true })
    sources?: Source[];

    @Column({ type: 'varchar', nullable: true })
    onchainId?: string;

    @Column({ type: 'varchar', nullable: true })
    transactionHash?: string;

    @Column({ type: 'bigint', transformer: bigint })
    @Transform(transformBigInt)
    volume: bigint = 0n;

    @Column({ type: 'bigint', transformer: bigint })
    @Transform(transformBigInt)
    tradeCount: bigint = 0n;

    // max 1000 = 100%, 1 = 0.1%,
    @Column({ type: 'bigint', transformer: bigint, default: 0n })
    @Transform(transformBigInt)
    yesPrice: bigint = 0n;

    @Column({ type: 'bigint', transformer: bigint, default: 0n })
    @Transform(transformBigInt)
    noPrice: bigint = 0n;

    @Column({ type: 'bigint', transformer: bigint, default: 0n })
    @Transform(transformBigInt)
    lastYesPrice: bigint = 0n;

    @Column({ type: 'bigint', transformer: bigint, default: 0n })
    @Transform(transformBigInt)
    lastNoPrice: bigint = 0n;

    @ManyToOne(() => EventEntity, event => event.markets, { createForeignKeyConstraints: false })
    public event: EventEntity;
}
