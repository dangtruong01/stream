import { ApiProperty } from '@nestjs/swagger';

export class AddWatchlistDto {
    @ApiProperty()
    marketId: string;
}

export class AddWatchlistResponseDto {}
