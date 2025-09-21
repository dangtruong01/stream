import { Module } from '@nestjs/common';
import { UserController } from './controllers/user.controller';
import { UserService } from './services/user.service';
import { WalletService } from './services/wallet.service';
import { ChainModule } from '@modules/chain/chain.module';
import { ShareService } from './services/share.service';
import { WinrateService } from '@modules/user/services/winrate.service';
import { WatchlistService } from './services/watchlist.service';

const controllers = [UserController];
const services = [UserService, WalletService, ShareService, WatchlistService, WinrateService];

@Module({
    imports: [ChainModule],
    controllers: [...controllers],
    providers: [...services],
    exports: [...services],
})
export class UserModule {}
