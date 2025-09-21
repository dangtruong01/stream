import { OrderEntity } from '@models/entities/order.entity';
import { OutcomeType } from '@modules/market/types/outcome';
import { OrderSide, OrderType } from '@modules/order/types/order';
import { BigIntUtil } from '@shared/utils/bigint';
import PriorityQueue from '../../shared/utils/queue';
import { Transform, Type } from 'class-transformer';
import { transformBigInt } from '@shared/decorators/transformers/big-int.transformer';

export class Match {
    @Type(() => OrderEntity)
    order: OrderEntity;
    @Type(() => MatchedOrder)
    matchedOrders: MatchedOrder[];
}

export class MatchedOrder {
    @Type(() => OrderEntity)
    order: OrderEntity;
    @Transform(transformBigInt)
    amount: bigint;
    @Transform(transformBigInt)
    price: bigint;
}

export class OrderBook {
    private unit: bigint;
    private marketId: string;
    private liquidities: Map<string, bigint> = new Map();

    // Only two queues - bids and asks
    private bidQueue: PriorityQueue<OrderEntity>;
    private askQueue: PriorityQueue<OrderEntity>;

    constructor(marketId: string, decimals: bigint) {
        this.marketId = marketId;
        this.unit = 10n ** decimals;

        // Initialize queues with comparison functions that handle both Yes/No orders
        this.bidQueue = new PriorityQueue<OrderEntity>(this.bidOrderComparator);
        this.askQueue = new PriorityQueue<OrderEntity>(this.askOrderComparator);
    }

    // Compare bids based on effective price (handling both Yes and No orders)
    private bidOrderComparator = (a: OrderEntity, b: OrderEntity) => {
        const priceA = this.getEffectivePrice(a);
        const priceB = this.getEffectivePrice(b);
        return Number(priceB - priceA) || a.createdAt - b.createdAt;
    };

    // Compare asks based on effective price (handling both Yes and No orders)
    private askOrderComparator = (a: OrderEntity, b: OrderEntity) => {
        const priceA = this.getEffectivePrice(a);
        const priceB = this.getEffectivePrice(b);
        return Number(priceA - priceB) || a.createdAt - b.createdAt;
    };

    // Get effective price for comparison (inverting No orders)
    private getEffectivePrice(order: OrderEntity): bigint {
        return order.outcome.type === OutcomeType.No ? this.unit - order.price : order.price;
    }

    // Get the appropriate queue based on the effective side of the order
    private getQueue(order: OrderEntity, opposite: boolean = false): PriorityQueue<OrderEntity> {
        const effectiveSide = this.getEffectiveSide(order);
        if (opposite) {
            return effectiveSide === OrderSide.Bid ? this.askQueue : this.bidQueue;
        }
        return effectiveSide === OrderSide.Bid ? this.bidQueue : this.askQueue;
    }

    // Get effective side considering both order side and outcome type
    private getEffectiveSide(order: OrderEntity): OrderSide {
        if (order.outcome.type === OutcomeType.Yes) {
            return order.side;
        }
        // For No orders, flip the side
        return order.side === OrderSide.Bid ? OrderSide.Ask : OrderSide.Bid;
    }

    // Check if two orders can match based on their effective prices
    private canMatch(order: OrderEntity, oppositeOrder: OrderEntity): boolean {
        const orderEffectivePrice = this.getEffectivePrice(order);
        const oppositeEffectivePrice = this.getEffectivePrice(oppositeOrder);

        return this.getEffectiveSide(order) === OrderSide.Bid
            ? orderEffectivePrice >= oppositeEffectivePrice
            : orderEffectivePrice <= oppositeEffectivePrice;
    }

    public matchOrder(order: OrderEntity): Match {
        const matches: Match = {
            order: order,
            matchedOrders: [],
        };

        switch (order.type) {
            case OrderType.FOK:
                this.matchMarketOrder(order, matches);
                break;
            case OrderType.GTC:
            case OrderType.GTD:
                this.matchLimitOrder(order, matches);
                break;
        }

        return matches;
    }

    private checkLiquidityAvailable(order: OrderEntity): boolean {
        const effectiveSide = this.getEffectiveSide(order);
        const effectivePrice = this.getEffectivePrice(order);
        const expectedAvgPrice =
            effectiveSide === OrderSide.Bid
                ? (effectivePrice * (1000n + order.slippage)) / 1000n
                : (effectivePrice * (1000n - order.slippage)) / 1000n;
        let expectedAmount = order.amount;
        const expectedCost = expectedAvgPrice * order.amount;

        const oppositeQueue = this.getQueue(order, true);
        if (oppositeQueue.isEmpty()) {
            return false;
        }

        let cost = 0n;
        while (expectedAmount > 0n) {
            const oppositeOrder = oppositeQueue.peek();

            const amount = expectedAmount > oppositeOrder.amount ? oppositeOrder.amount : expectedAmount;
            const oppositeEffectivePrice = this.getEffectivePrice(oppositeOrder);
            cost += oppositeEffectivePrice * amount;

            if (effectiveSide === OrderSide.Bid) {
                if (cost > expectedCost) return false;
            } else {
                if (cost < expectedCost) return false;
            }

            expectedAmount -= amount;
        }

        return true;
    }

    private matchMarketOrder(order: OrderEntity, matches: Match): void {
        if (!this.checkLiquidityAvailable(order)) {
            return;
        }

        const oppositeQueue = this.getQueue(order, true);

        while (!oppositeQueue.isEmpty() && order.fullfilled < order.amount) {
            const oppositeOrder = oppositeQueue.peek();

            const matchAmount = BigIntUtil.min(
                order.amount - order.fullfilled,
                oppositeOrder.amount - oppositeOrder.fullfilled,
            );

            order.fullfilled += matchAmount;
            oppositeOrder.fullfilled += matchAmount;

            const matchPrice = this.getEffectivePrice(oppositeOrder);

            // If this was a No order match, convert the price back
            const finalPrice = oppositeOrder.outcome.type === OutcomeType.No ? this.unit - matchPrice : matchPrice;

            matches.matchedOrders.push({
                order: oppositeOrder,
                amount: matchAmount,
                price: finalPrice,
            });

            this.updateLiquidity(oppositeOrder, -matchAmount);

            if (oppositeOrder.fullfilled === oppositeOrder.amount) {
                oppositeQueue.dequeue();
            }

            if (order.fullfilled === order.amount) break;
        }
    }

    private matchLimitOrder(order: OrderEntity, matches: Match): void {
        const oppositeQueue = this.getQueue(order, true);

        while (!oppositeQueue.isEmpty() && order.fullfilled < order.amount) {
            const oppositeOrder = oppositeQueue.peek();

            if (!this.canMatch(order, oppositeOrder)) break;

            const matchAmount = BigIntUtil.min(
                order.amount - order.fullfilled,
                oppositeOrder.amount - oppositeOrder.fullfilled,
            );

            order.fullfilled += matchAmount;
            oppositeOrder.fullfilled += matchAmount;

            // Calculate midpoint price between effective bid and ask prices
            const orderEffectivePrice = this.getEffectivePrice(order);
            const oppositeEffectivePrice = this.getEffectivePrice(oppositeOrder);
            const matchPrice = (orderEffectivePrice + oppositeEffectivePrice) / 2n;

            // If this was a No order match, convert the price back
            const finalPrice = oppositeOrder.outcome.type === OutcomeType.No ? this.unit - matchPrice : matchPrice;

            matches.matchedOrders.push({
                order: oppositeOrder,
                amount: matchAmount,
                price: finalPrice,
            });

            this.updateLiquidity(oppositeOrder, -matchAmount);

            if (oppositeOrder.fullfilled === oppositeOrder.amount) {
                oppositeQueue.dequeue();
            }

            if (order.fullfilled === order.amount) break;
        }

        if (order.fullfilled < order.amount) {
            this.addOrder(order);
        }
    }

    public cancelOrder(order: OrderEntity): void {
        const queue = this.getQueue(order);
        const orderIdx = queue.find(item => {
            if (item.id === order.id) return 0;
            if (item.id < order.id) return 1;
            if (item.id > order.id) return -1;
        });
        if (orderIdx !== -1) {
            queue.removeIndex(orderIdx);
            this.updateLiquidity(order, -(order.amount - order.fullfilled));
        }
    }

    private addOrder(order: OrderEntity): void {
        const queue = this.getQueue(order);
        queue.enqueue(order);
        this.updateLiquidity(order, order.amount - order.fullfilled);
        console.log('Order added', order.id, order.side, order.outcome.type, order.price, order.amount);
    }

    private updateLiquidity(order: OrderEntity, amount: bigint): void {
        const effectiveSide = this.getEffectiveSide(order);
        const effectivePrice = this.getEffectivePrice(order);
        const key = `${effectiveSide}-${effectivePrice}`;
        const currentAmount = this.liquidities[key] || 0n;
        this.liquidities[key] = currentAmount + amount;
    }

    public getPrice() {
        const askOrder = this.askQueue.peek();
        const bidOrder = this.bidQueue.peek();
        return {
            'Ask-Yes': askOrder?.price !== undefined ? this.getEffectivePrice(askOrder) : 0n,
            'Bid-Yes': bidOrder?.price !== undefined ? this.getEffectivePrice(bidOrder) : 0n,
            'Ask-No': bidOrder?.price !== undefined ? this.unit - this.getEffectivePrice(bidOrder) : 0n,
            'Bid-No': askOrder?.price !== undefined ? this.unit - this.getEffectivePrice(askOrder) : 0n,
        };
    }

    public getOrderBook() {
        return this.liquidities;
    }
}
