import { BaseEntity } from '@shared/base/models/base.entity';
import { Column, Entity } from 'typeorm';

@Entity({ name: 'winrate' })
export class WinrateEntity extends BaseEntity {
    @Column({ type: 'varchar' })
    public userId: string;

    @Column({ type: 'int', default: 0 })
    public win: number;

    @Column({ type: 'int', default: 0 })
    public total: number;
}
