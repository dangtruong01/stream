import { Pagination } from 'nestjs-typeorm-paginate';
import { EventEntity } from '@models/entities/event.entity';

export class GetEventListRequestDto {}

export class GetEventListResponseDto extends Pagination<EventEntity> {}
