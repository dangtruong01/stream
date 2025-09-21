import { Injectable } from '@nestjs/common';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { WinrateRepository } from '@models/repositories/winrate.repository';
import { Logger } from 'log4js';

@Injectable()
export class WinrateService {
    protected logger: Logger;
    protected configService: ConfigService;

    constructor(
        protected loggerService: LoggerService,
        protected jwtService: JwtService,
        configService: ConfigService,
        private readonly winrateRepository: WinrateRepository,
    ) {
        this.logger = this.loggerService.getLogger(WinrateService.name);
        this.configService = configService;
    }

    async getWinrate(userId: string) {
        const winrate = await this.winrateRepository.findOneBy({ userId });
        if (!winrate.total) {
            return 0;
        } else {
            return parseFloat((winrate.win / winrate.total).toFixed(2));
        }
    }
}
