import { IsOptional, IsString, IsUrl } from 'class-validator';

export enum EventType {
    Single = 'single',
    Multiple = 'multiple',
}

export class Source {
    @IsOptional()
    @IsUrl()
    url: string;
    @IsString()
    title: string;
}
