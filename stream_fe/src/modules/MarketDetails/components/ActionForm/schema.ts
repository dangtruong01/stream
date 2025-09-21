import { z } from 'zod';

export const postOrder = (
  balance: number,
  type: string,
  isBid: boolean,
  isYes: boolean,
  askShareYes: number,
  askShareNo: number,
) =>
  z
    .object({
      outcomeId: z.string({
        required_error: 'Outcome ID is required',
      }),
      amount: z.coerce
        .string({
          required_error: 'Amount is required',
        })
        .refine(
          () => {
            return balance > 0;
          },
          {
            message: 'Insuffient balance',
          },
        )
        .refine(
          (value) => {
            const parsed = Number(value);
            // When is limit order, must be greater than 5 shares
            if (type === 'GTC') {
              return parsed >= 5;
            }
            return true;
          },
          {
            message: 'Minimum 5 shares for limit orders',
          },
        ),
      price: z.coerce
        .string({
          required_error: 'Limit price is required',
        })
        .refine(
          (value) => {
            const parsed = Number(value);
            if (type === 'FOK') {
              // FOK orders can have optional price
              return true;
            }
            // For non-FOK orders, price must be between 0.1 and 99.9
            return !Number.isNaN(parsed) && parsed >= 0.1 && parsed <= 99.9;
          },
          {
            message:
              type === 'FOK'
                ? 'Price is optional for FOK orders'
                : 'Price must be between 0.1 and 99.9',
          },
        ),
      type: z.string({
        required_error: 'Type is required',
      }),
      side: z.string({
        required_error: 'Side is required',
      }),
      signature: z.string({
        required_error: 'Signature is required',
      }),
    })
    .refine(
      (value) => {
        const estCost = Number(
          ((+value.amount * +value.price) / 100).toFixed(2),
        );
        if (type === 'FOK') {
          // Market, input amount must be greater than 0
          return +value.amount !== 0;
          // Limit, estimate cost must be greater than 0
        }
        if (type === 'GTC') return estCost !== 0;
        return true;
      },
      {
        message: `Amount must be greater than 0 and less than or equal to your balance ($${balance.toFixed(2)})`,
        path: ['amount'],
      },
    )
    .refine(
      (value) => {
        const estCost = Number(
          ((+value.amount * +value.price) / 100).toFixed(2),
        );
        if (isBid) {
          // Buy market, input <= balance
          if (type === 'FOK') {
            return +value.amount <= balance;
          }
          // Buy limit, price * shares <= balance
          return estCost <= balance;
        }
        return true;
      },
      {
        message: `Insuffient balance`,
        path: ['amount'],
      },
    )
    .refine(
      (value) => {
        // Sell, input shares <= shares held
        if (!isBid) {
          if (isYes) {
            return +value.amount <= askShareYes;
          }
          return +value.amount <= askShareNo;
        }

        return true;
      },
      {
        message: 'Not enough shares held',
        path: ['amount'],
      },
    );

export type WithdrawSchemaType = z.infer<ReturnType<typeof postOrder>>;
