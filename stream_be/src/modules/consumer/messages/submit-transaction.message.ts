export interface SubmitTransactionMessage {
    txData: RawTransactionData | BuiltTransactionData;
    built: boolean;
}

export interface RawTransactionData {
    type: TransactionType;
    data: object;
}

export interface BuiltTransactionData {
    bytes: string;
    signatures: string[];
}

export enum TransactionType {
    CreateMarket = 'createMarket',
    Deposit = 'deposit',
    Withdraw = 'withdraw',
    ClaimReward = 'claimReward',
}

export interface CreateMarketPayload {
    id: string[];
    creator: string;
    name: string[];
    condition: string;
    start_time: number;
    end_time: number;
}

export interface DepositPayload {
    sender: string;
    amount: string;
}

export interface WithdrawPayload {
    user: string;
    withdrawId: string;
    amount: string;
}

export interface ClaimRewardPayload {
    winner: boolean;
    id: string;
    marketId: string;
}
