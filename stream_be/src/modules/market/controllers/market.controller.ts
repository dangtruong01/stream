import { MarketService } from '../services/market.service';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { Logger } from 'log4js';
import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiOkResponsePayload, EApiOkResponsePayload } from '@shared/swagger';
import { GetMarketListRequestDto, GetMarketListResponseDto } from '../dtos/get-market-list.dto';
import { GetMarketRequestDto, GetMarketResponseDto } from '../dtos/get-market.dto';
import { CommentService } from '@modules/comment/services/comment.service';
import { GetOrderBookResponseDto } from '../dtos/get-order-book.dto';
import { OracleService } from '@modules/oracle/services/oracle.service';
import { GetDataResponseDto } from '@modules/oracle/dtos/get-data.dto';

@ApiTags('market')
// @UseGuards(UserGuard)
@Controller('market')
export class MarketController {
    constructor(
        private loggerService: LoggerService,
        private marketService: MarketService,
        private commentService: CommentService,
        private oracleService: OracleService,
    ) {
        this.logger = this.loggerService.getLogger(MarketController.name);
    }

    private logger: Logger;

    @Get('/popular')

    // @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiQuery({ name: 'category', required: false, type: String })
    @ApiOkResponsePayload(GetMarketListResponseDto, EApiOkResponsePayload.OBJECT, true)
    async getPopularMarket(
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
        @Query('category') categories?: string,
    ): Promise<GetMarketListRequestDto> {
        limit = limit > 100 ? 100 : limit;
        return await this.marketService.popular(
            {
                page,
                limit,
            },
            categories,
        );
    }

    @Get('/')
    // @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiQuery({ name: 'name', required: false, type: String })
    @ApiQuery({ name: 'category', required: false, type: String })
    @ApiQuery({ name: 'user', required: false, type: String })
    @ApiOkResponsePayload(GetMarketListResponseDto, EApiOkResponsePayload.OBJECT, true)
    async getMarketList(
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
        @Query('name') name?: string,
        @Query('user') userId?: string,
        @Query('category') categories?: string,
    ): Promise<GetMarketListRequestDto> {
        limit = limit > 100 ? 100 : limit;
        return this.marketService.paginate(
            {
                page,
                limit,
            },
            { name, categories, userId },
        );
    }

    @Get('/search')
    // @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(GetMarketListResponseDto, EApiOkResponsePayload.OBJECT, true)
    async searchByName(@Query('name') name: string): Promise<GetMarketListRequestDto> {
        return this.marketService.search(name);
    }

    @Get('/:id')
    // @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(GetMarketResponseDto, EApiOkResponsePayload.OBJECT)
    async getMarket(@Param() params: GetMarketRequestDto): Promise<GetMarketResponseDto> {
        const { id } = params;
        const market = await this.marketService.find({
            id,
        });

        return market;
    }

    // @UseGuards(AccessTokenGuard)
    // @Post('/')
    // @ApiBearerAuth()
    // @ApiOperation({
    //     description: '',
    // })
    // @ApiOkResponsePayload(CreateMarketResponseDto, EApiOkResponsePayload.OBJECT)
    // async createMarket(
    //     @Body() body: CreateMarketRequestDto,
    //     @CurrentUser() user: UserEntity,
    // ): Promise<CreateMarketResponseDto> {
    //     this.logger.info(body);
    //
    //     // TODO: use the real implementation
    //     const result = await this.marketService.create(user, body);
    //
    //     return {
    //         ...result,
    //     };
    // }

    @Get('/order-book/:marketId')
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(GetOrderBookResponseDto, EApiOkResponsePayload.OBJECT, true)
    async getOrderBook(@Param('marketId') marketId: string): Promise<any> {
        return await this.marketService.getOrderBook(marketId);
    }

    @Get('/oracle/:marketId')
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(GetDataResponseDto, EApiOkResponsePayload.OBJECT)
    async getOracleData(@Param('marketId') marketId: string): Promise<GetDataResponseDto> {
        return this.oracleService.getWinner(marketId);
    }

    @Get('/top-holders/:marketId')
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(GetOrderBookResponseDto, EApiOkResponsePayload.OBJECT, true)
    async getTopHolders(
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
        @Param('marketId') marketId: string,
    ): Promise<GetMarketListRequestDto> {
        limit = limit > 100 ? 100 : limit;
        return await this.marketService.getTopHolders(
            {
                page,
                limit,
            },
            marketId,
        );
    }
}
