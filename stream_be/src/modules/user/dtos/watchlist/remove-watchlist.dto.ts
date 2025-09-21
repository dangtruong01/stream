import { ApiProperty } from '@nestjs/swagger';

export class RemoveWatchlistDto {
    @ApiProperty()
    marketId: string;
}

export class RemoveWatchlistResponseDto {}
