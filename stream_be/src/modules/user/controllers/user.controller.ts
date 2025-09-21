import {
    Body,
    Controller,
    DefaultValuePipe,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserService } from '../services/user.service';
import { Logger } from 'log4js';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { AccessTokenGuard } from '@modules/auth/guards/access-token.guard';
import { ApiOkResponsePayload, EApiOkResponsePayload } from '@shared/swagger';
import { ProfileResponseDto } from '../dtos/profile.dto';
import { UserEntity } from '@models/entities/user.entity';
import { DepositRequestDto, DepositResponseDto } from '../dtos/deposit.dto';
import { WithdrawDto, WithdrawRequestDto, WithdrawResponseDto } from '../dtos/withdraw.dto';
import { WalletService } from '../services/wallet.service';
import { CurrentUser } from '@modules/auth/decorators/current-user.decorator';
import { RequestDepositRequestDto } from '../dtos/request-deposit.dto';
import { Pagination } from 'nestjs-typeorm-paginate';
import { BalanceChangeEntity } from '@models/entities/balance-change.entity';
import { ShareService } from '../services/share.service';
import { ShareEntity } from '@models/entities/share.entity';
import { UpdateProfileRequestDto } from '../dtos/update-profile.dto';
import { BalanceChangeType } from '../types/balance-change.type';
import { GetDataResponseDto } from '@modules/oracle/dtos/get-data.dto';
import { WinrateService } from '@modules/user/services/winrate.service';
import { WatchlistService } from '../services/watchlist.service';
import { WatchlistEntity } from '@models/entities/watchlist.entity';
import { RemoveWatchlistResponseDto } from '../dtos/watchlist/remove-watchlist.dto';
import { AddWatchlistResponseDto } from '../dtos/watchlist/add-watchlist.dto';

@ApiTags('user')
@Controller('user')
export class UserController {
    private logger: Logger;

    constructor(
        private loggerService: LoggerService,
        private readonly userService: UserService,
        private readonly walletService: WalletService,
        private readonly shareService: ShareService,
        private readonly watchlistService: WatchlistService,
        private readonly winrateService: WinrateService,
    ) {
        this.logger = this.loggerService.getLogger(UserController.name);
    }

    @UseGuards(AccessTokenGuard)
    @Get('/profile')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(ProfileResponseDto, EApiOkResponsePayload.OBJECT)
    async getProfile(@CurrentUser() user: UserEntity): Promise<ProfileResponseDto> {
        const { pnl, sharesValue } = await this.userService.getCurrentPnl(user.id);

        return {
            ...user,
            pnl,
            positionsValue: sharesValue,
            rank: 0,
            winRate: 0,
        };
    }

    @UseGuards(AccessTokenGuard)
    @Post('/profile')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(ProfileResponseDto, EApiOkResponsePayload.OBJECT)
    async updateProfile(@CurrentUser() user: UserEntity, @Body() body: UpdateProfileRequestDto): Promise<any> {
        user = await this.userService.update(user.id, body);
        return {
            ...user,
            pnl: 0,
            positionsValue: 0,
            rank: 0,
            volume: 0,
            winRate: 0,
        };
    }

    @UseGuards(AccessTokenGuard)
    @Post('/deposit')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(DepositResponseDto, EApiOkResponsePayload.OBJECT)
    async deposit(@Body() body: DepositRequestDto, @CurrentUser() user: UserEntity): Promise<DepositResponseDto> {
        await this.walletService.deposit(user, body.txBytes, body.signature);
        return {};
    }

    @UseGuards(AccessTokenGuard)
    @Post('/request-deposit')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(DepositResponseDto, EApiOkResponsePayload.OBJECT)
    async requestDeposit(
        @Body() body: RequestDepositRequestDto,
        @CurrentUser() user: UserEntity,
    ): Promise<DepositResponseDto> {
        return await this.walletService.requestDeposit(user, body.amount);
    }

    @UseGuards(AccessTokenGuard)
    @Post('/withdraw')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(WithdrawResponseDto, EApiOkResponsePayload.OBJECT)
    async withdraw(@Body() body: WithdrawDto, @CurrentUser() user: UserEntity): Promise<WithdrawResponseDto> {
        await this.walletService.withdraw(user, body.withdrawId, body.txBytes, body.signature);
        return {};
    }

    @UseGuards(AccessTokenGuard)
    @Post('/request-withdraw')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(WithdrawResponseDto, EApiOkResponsePayload.OBJECT)
    async requestWithdraw(
        @Body() body: WithdrawRequestDto,
        @CurrentUser() user: UserEntity,
    ): Promise<WithdrawResponseDto> {
        return await this.walletService.requestWithdraw(user, body.amount, body.address);
    }

    @UseGuards(AccessTokenGuard)
    @Get('/transaction-history')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'type', required: false, enum: BalanceChangeType })
    @ApiOkResponsePayload(ProfileResponseDto, EApiOkResponsePayload.OBJECT)
    async getTransactionHistory(
        @CurrentUser() user: UserEntity,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
        @Query('type') type?: BalanceChangeType,
    ): Promise<Pagination<BalanceChangeEntity>> {
        return await this.walletService.getTransactionHistory(user, page, limit, { type });
    }

    @UseGuards(AccessTokenGuard)
    @Get('/positions')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiOkResponsePayload(ProfileResponseDto, EApiOkResponsePayload.OBJECT)
    async getPositions(
        @CurrentUser() user: UserEntity,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
    ): Promise<Pagination<ShareEntity>> {
        // TODO: reduce data size
        return await this.shareService.paginate({ page, limit }, user.id);
    }

    @Get('/winrate/:userId')
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(GetDataResponseDto, EApiOkResponsePayload.OBJECT)
    async getWinrate(@Query('userId') userId: string): Promise<GetDataResponseDto> {
        return { data: await this.winrateService.getWinrate(userId) };
    }

    @UseGuards(AccessTokenGuard)
    @Get('/position/:marketId')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(ProfileResponseDto, EApiOkResponsePayload.OBJECT)
    async getPosition(@CurrentUser() user: UserEntity, @Param('marketId') marketId: string): Promise<ShareEntity[]> {
        return await this.shareService.getShare(marketId, user.id);
    }

    @UseGuards(AccessTokenGuard)
    @Get('/watchlists')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiOkResponsePayload(ProfileResponseDto, EApiOkResponsePayload.OBJECT)
    async getWatchlists(
        @CurrentUser() user: UserEntity,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
    ): Promise<Pagination<WatchlistEntity>> {
        // TODO: reduce data size
        return await this.watchlistService.paginate({ page, limit }, user.id);
    }

    @UseGuards(AccessTokenGuard)
    @Post('/watchlists/:eventId')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(AddWatchlistResponseDto, EApiOkResponsePayload.OBJECT)
    async addWatchlist(
        @CurrentUser() user: UserEntity,
        @Param('eventId') eventId: string,
    ): Promise<AddWatchlistResponseDto> {
        const watchlist = await this.watchlistService.add(user.id, eventId);

        return watchlist;
    }

    @UseGuards(AccessTokenGuard)
    @Delete('/watchlists/:eventId')
    @ApiBearerAuth()
    @ApiOperation({
        description: '',
    })
    @ApiOkResponsePayload(RemoveWatchlistResponseDto, EApiOkResponsePayload.OBJECT)
    async removeWatchlist(
        @CurrentUser() user: UserEntity,
        @Param('eventId') eventId: string,
    ): Promise<RemoveWatchlistResponseDto> {
        await this.watchlistService.remove(user.id, eventId);

        return {};
    }
}
