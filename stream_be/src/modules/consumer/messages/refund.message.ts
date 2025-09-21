export interface RefundMessage {
    userId: string;
    amount: bigint;
    note?: string;
}
