import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@shared/modules/loggers/logger.service';
import { InjectRedis } from '@songkeys/nestjs-redis';
import Redis from 'ioredis';
import { Logger } from 'log4js';
import { EEnvKey } from '@constants/env.constant';
import { JsonRpcProvider } from 'ethers';

@Injectable()
export class ChainService {
    protected logger: Logger;
    protected configService: ConfigService;

    private rpcProvider: JsonRpcProvider;

    constructor(
        protected loggerService: LoggerService,
        configService: ConfigService,
        @InjectRedis() private readonly redis: Redis,
    ) {
        this.logger = this.loggerService.getLogger(ChainService.name);
        this.configService = configService;

        this.rpcProvider = new JsonRpcProvider(this.configService.get(EEnvKey.RPC_URL));

        this.gqlClient = new SuiGraphQLClient({
            url: this.configService.get(EEnvKey.GQL_URL),
        });
    }

    getChainInfo() {
        // this.client.get
    }

    getClient() {
        return this.client;
    }

    getGqlClient() {
        return this.gqlClient;
    }
}
