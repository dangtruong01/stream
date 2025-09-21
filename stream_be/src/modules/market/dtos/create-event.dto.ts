import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString, IsUrl, Length } from 'class-validator';
import { Type } from 'class-transformer';
import { EventType } from '@modules/market/types/event';

export class CreateEventRequestDto {
    @ApiProperty()
    name: string;

    @ApiProperty()
    @IsString()
    @Length(1, 800)
    description?: string;

    @ApiProperty()
    @IsOptional()
    @IsUrl()
    image?: string;

    @ApiProperty()
    @IsNumber()
    startTime: number;

    @ApiProperty()
    @IsNumber()
    endTime: number;

    @ApiProperty()
    collateralToken: string;

    @ApiProperty()
    @IsOptional()
    category?: string[];

    @ApiProperty()
    conditions: string;
    // conditions: ConditionInput[];

    @ApiProperty()
    @IsOptional()
    @IsArray()
    @Type(() => Source)
    sources?: Source[];

    @ApiProperty()
    @IsArray()
    @Type(() => Market)
    markets: Market[];

    @ApiProperty({
        enum: EventType,
    })
    @IsString()
    type: EventType;
}

export class Market {
    @IsString()
    name: string;

    @IsOptional()
    @IsUrl()
    image?: string;

    @IsString()
    condition: string;
}

export class Source {
    @IsOptional()
    @IsUrl()
    url: string;

    @IsString()
    title: string;
}

export class CreateEventResponseDto {}
