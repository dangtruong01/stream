import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import type { z } from 'zod';

import { DatePicker } from '@/components/common/DatePicker';
import Flex from '@/components/common/Flex';
import Stack from '@/components/common/Stack';
import { StatusModal } from '@/components/common/StatusModal';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { UpDownButton } from '@/components/common/UpDownButton';
import ConnectButton from '@/components/connectWallet/ConnectButton';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TimePicker } from '@/components/ui/time-picker';
import { Tooltip } from '@/components/ui/tooltip';
import { USDC_DECIMALS } from '@/constants';
import { useWatchList } from '@/contexts/watchlistContext';
import {
  BetOutcomeType,
  EBetStatusOption,
  EOrderType,
} from '@/enums/bet-status';
import { postOrder } from '@/modules/MarketDetails/components/ActionForm/schema';
import { MarketService } from '@/services/markets';
import { OrderService } from '@/services/orders';
import type { IPostOrderRequest } from '@/services/orders/types';
import { UserService } from '@/services/userService';
import { setBet } from '@/store/betSlice';
import { selectOrderbook } from '@/store/orderbookSlice';
import { selectProfile } from '@/store/profileSlice';
import { selectSettings } from '@/store/settingsSlice';
import { calculateOrder } from '@/utils/calculateOrder';
import { handleBignumber } from '@/utils/handleBignumber';

import TransactionSettingsDialog from './TransactionSettingsDialog';

interface IBetActionProps {
  isBid: boolean;
  isLimit: boolean;
  selectedMarketId: string;
}

interface TooltipPriceProps {
  isBid: boolean;
}

const TooltipPrice = ({ isBid }: TooltipPriceProps) => {
  const betState = useSelector((state: any) => state.bet);

  return (
    <Stack className=" max-w-96">
      <div>
        <Typography.Text className="!text-[#EBEBEB]" size={15}>
          What do the prices mean?
        </Typography.Text>
        <Typography.Text size={13} className="text-text-a100">
          Prices reflect odds of&nbsp;
          <span className="text-text-support-match">
            {isBid
              ? handleBignumber.divideDecimal(betState.bidPriceYes)
              : handleBignumber.divideDecimal(betState.askPriceYes)}
            % Yes
          </span>
          &nbsp;and&nbsp;
          <span className="text-text-support-blue">
            {isBid
              ? handleBignumber.divideDecimal(betState.bidPriceNo)
              : handleBignumber.divideDecimal(betState.askPriceNo)}
            % No
          </span>
          . If you&#39;re right, the payout per contract is $1 (and if not, you
          get $0).
        </Typography.Text>
      </div>
      <div>
        <Typography.Text className="!text-[#EBEBEB]" size={15}>
          Why don&#39;t they add up to 100?
        </Typography.Text>
        <Typography.Text size={13} className="text-text-a100">
          Slight offsets happen due to market uncertainty. Imagine buying
          lemonade at a stand. You offer $1, the highest you’d pay (bid). The
          seller sets their lowest price $1.20 (ask). The $0.20 gap leaves room
          for bargaining (spread).
        </Typography.Text>
      </div>
    </Stack>
  );
};

const BetAction = ({ isBid, isLimit, selectedMarketId }: IBetActionProps) => {
  const params = useParams<{ id: string }>();
  const { data: dataOrderbook } = useQuery({
    queryKey: ['orderBookData-multi-outcome', selectedMarketId],
    queryFn: () => MarketService.getOrderBook(selectedMarketId!),
    enabled: !!selectedMarketId,
    refetchInterval: 5000,
  });

  // HOOKS
  const { profile, isLoggedIn } = useSelector(selectProfile);
  const { price: limitPrice } = useSelector(selectOrderbook);
  const { slippage } = useSelector(selectSettings);

  const dispatch = useDispatch();

  // STATES
  const [placeOrderModalOpen, setPlaceOrderModalOpen] = useState(false);
  const [shares, setShares] = useState<number>(0);
  const [avgPrice, setAvgPrice] = useState<number>(0);
  // const [txsString, setTxsString] = React.useState('');
  // TODO: Set Expiration
  // const [isSetExpiration, setIsSetExpiration] = useState(false);
  const isSetExpiration = false;
  const [selectedExpiration, setSelectedExpiration] = useState('endOfDay');
  const betState = useSelector((state: any) => state.bet);
  const [estCost, setEstCost] = useState<number>(0);
  const { watchlistData, addWatchlist } = useWatchList();

  // QUERIES
  const { mutate: placeOrderMutate, isPending: isPlaceOrderLoading } =
    useMutation({
      mutationFn: (data: IPostOrderRequest) => OrderService.postOrder(data),
      onSuccess: () => {
        const isInCart = !!watchlistData?.find((i) => i.eventId === params?.id);
        if (!isInCart) {
          addWatchlist(params.id);
        }
        // setTxsString('fakeTXSString');
      },
    });

  const { data: positionsData } = useQuery({
    queryKey: ['getMarketPositions', profile?.id],
    queryFn: async () => {
      const result = await UserService.marketPosition(selectedMarketId!);
      return result;
    },
    enabled: !!profile?.id,
    refetchInterval: 3000,
  });

  const bidPriceYes = Number(
    handleBignumber.divideDecimal(betState.bidPriceYes),
  );
  const askPriceYes = Number(
    handleBignumber.divideDecimal(betState.askPriceYes),
  );
  const bidPriceNo = Number(handleBignumber.divideDecimal(betState.bidPriceNo));
  const askPriceNo = Number(handleBignumber.divideDecimal(betState.askPriceNo));

  const askShareYes = useMemo(
    () =>
      positionsData?.find((pos) => pos.outcomeId === betState.outcomeYesId)
        ?.balance,
    [positionsData, betState.outcomeYesId],
  );

  const askShareNo = useMemo(
    () =>
      positionsData?.find((pos) => pos.outcomeId === betState.outcomeNoId)
        ?.balance,
    [positionsData, betState.outcomeNoId],
  );

  // FORM HANDLERS
  const postOrderSchema = useMemo(() => {
    return postOrder(
      +handleBignumber.divideDecimal(profile?.balance, USDC_DECIMALS),
      isLimit ? EOrderType.GTC : EOrderType.FOK,
      isBid,
      betState.type === BetOutcomeType.YES,
      Number(askShareYes ?? 0),
      Number(askShareNo ?? 0),
    );
  }, [
    profile?.balance,
    isLimit,
    isBid,
    betState.type,
    askShareYes,
    askShareNo,
    estCost,
    shares,
    dataOrderbook,
  ]);

  const {
    watch,
    formState,
    reset,
    resetField,
    setValue,
    register,
    handleSubmit,
    trigger,
  } = useForm<z.infer<typeof postOrderSchema>>({
    resolver: zodResolver(postOrderSchema),
    defaultValues: {
      outcomeId: '',
      amount: '0',
      price: '0',
      type: EOrderType.FOK,
      side: isBid ? EBetStatusOption.BID : EBetStatusOption.ASK,
      signature: 'signature',
    },
    mode: 'onChange',
    reValidateMode: 'onChange',
  });
  const { errors } = formState;
  const price = watch('price');
  const amount = watch('amount');
  // const estCost = ((+amount * +price) / 100).toFixed(2);
  const payoutCost = Number(amount) - Number(estCost);
  const onSubmit = (data: z.infer<typeof postOrderSchema>) => {
    const orderData = {
      outcomeId:
        betState.type === BetOutcomeType.YES
          ? betState.outcomeYesId
          : betState.outcomeNoId,
      amount: isLimit ? amount : isBid ? Math.floor(shares).toString() : amount,
      ...(isLimit
        ? { price: handleBignumber.powDecimal(data.price, 4) }
        : { slippage: Number(slippage * 10).toString() }),
      type: isLimit ? EOrderType.GTC : EOrderType.FOK,
      side: isBid ? EBetStatusOption.BID : EBetStatusOption.ASK,
      signature: 'signature',
    };
    setPlaceOrderModalOpen(true);
    placeOrderMutate(orderData);
    reset();
  };

  // FUNCTIONS
  const handlePriceIncrement = () => {
    setValue('price', (Number(price) + 1).toString());
  };

  const handlePriceDecrement = () => {
    setValue('price', Math.max(0, Number(price) - 1).toString());
  };

  const handleAmountIncrement = () => {
    setValue('amount', (Number(amount) + 1).toString());
  };

  const handleAmountDecrement = () => {
    setValue('amount', Math.max(0, Number(amount) - 1).toString());
  };

  const onBetClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    betType: 'YES' | 'NO',
  ) => {
    event?.stopPropagation();
    resetField('price');
    resetField('amount');
    dispatch(
      setBet({
        ...betState,
        type: BetOutcomeType[betType],
        isBid,
      }),
    );
  };

  // EFFECTS
  useEffect(() => {
    if (limitPrice) {
      setValue('price', limitPrice.toString());
    }
  }, [limitPrice, setValue]);

  useEffect(() => {
    let averagePrice = 0;

    if (!dataOrderbook || !dataOrderbook.data) {
      return;
    }

    const { type: betType } = betState;
    const { bidYes, bidNo, askYes, askNo } = dataOrderbook.data;
    const calculatePrices = (
      isBidOrder: boolean,
      outcomeType: BetOutcomeType,
    ) => {
      if (isBidOrder) {
        let totalShares = 0;
        if (outcomeType === BetOutcomeType.YES) {
          totalShares = calculateOrder.calculateShares(askYes, amount);
          setShares(totalShares);
          return {
            calcPrice: bidPriceYes,
            calcAvg: calculateOrder.avgPrice(askYes, shares, false),
          };
        }
        totalShares = calculateOrder.calculateShares(askNo, amount);
        setShares(totalShares);
        return {
          calcPrice: bidPriceNo,
          calcAvg: calculateOrder.avgPrice(askNo, shares, false),
        };
      }
      if (outcomeType === BetOutcomeType.YES) {
        return {
          calcPrice: askPriceYes,
          calcAvg: calculateOrder.avgPrice(bidYes, shares, true),
        };
      }
      return {
        calcPrice: askPriceNo,
        calcAvg: calculateOrder.avgPrice(bidNo, shares, true),
      };
    };

    const { calcAvg } = calculatePrices(isBid, betType);
    averagePrice = calcAvg;

    setAvgPrice(averagePrice);
  }, [
    amount,
    bidPriceYes,
    bidPriceNo,
    askPriceYes,
    askPriceNo,
    isBid,
    betState.type,
    dataOrderbook,
    shares,
  ]);

  useEffect(() => {
    setEstCost(Number(((+amount * +price) / 100).toFixed(2)));
  }, [amount, price]);
  const { isValid } = formState;

  useEffect(() => {
    reset();
  }, [isLimit]);

  // Revalidate when price or amount changes
  useEffect(() => {
    // Only trigger when user first interacts with form
    if (!!Number(price) || !!Number(amount))
      (async () => {
        await trigger(['amount', 'price']);
      })();
  }, [price, amount]);

  return (
    <div>
      <Stack className="gap-0">
        <Stack className="mb-7">
          <Flex className="items-center">
            <Typography.Text size={13} className="text-text-a100">
              Pick a sides
            </Typography.Text>
            <Tooltip content={<TooltipPrice isBid={isBid} />} side="bottom">
              <div>
                <Svg src="/icons/info_outline.svg" />
              </div>
            </Tooltip>
          </Flex>
          <Flex>
            <Button
              className="w-full"
              variant={`bet_yes${betState.type === BetOutcomeType.YES ? '_active' : ''}`}
              onClick={(e) => onBetClick(e, 'YES')}
            >
              Yes {isBid ? bidPriceYes : askPriceYes}¢
            </Button>
            <Button
              variant={`bet_no${betState.type === BetOutcomeType.NO ? '_active' : ''}`}
              className="w-full"
              onClick={(e) => onBetClick(e, 'NO')}
            >
              No {isBid ? bidPriceNo : askPriceNo}¢
            </Button>
          </Flex>
        </Stack>

        {isLimit ? (
          <Stack className="gap-y-7">
            <Stack>
              <UpDownButton
                label="Limit Price"
                placeholder="0"
                name="price"
                register={register}
                onIncrement={handlePriceIncrement}
                onDecrement={handlePriceDecrement}
                isError={!isLoggedIn || !!errors.price}
                prefix="¢"
              />
              {!isLoggedIn && (
                <Typography.Text
                  size={13}
                  className="text-text-support-red"
                  weight="medium"
                >
                  Connect your wallet to place an order
                </Typography.Text>
              )}
              {isLoggedIn && errors.price && (
                <Typography.Text
                  size={13}
                  className="text-text-support-red"
                  weight="medium"
                >
                  {errors.price.message}
                </Typography.Text>
              )}
            </Stack>

            <Stack>
              <UpDownButton
                label="Shares"
                placeholder="0"
                name="amount"
                register={register}
                onIncrement={handleAmountIncrement}
                onDecrement={handleAmountDecrement}
                isError={!isLoggedIn || !!errors.amount}
              />
              {!isLoggedIn && (
                <Typography.Text
                  size={13}
                  className="text-text-support-red"
                  weight="medium"
                >
                  Connect your wallet to place an order
                </Typography.Text>
              )}

              {isLoggedIn && errors.amount && (
                <Typography.Text
                  size={13}
                  className="text-text-support-red"
                  weight="medium"
                >
                  {errors.amount.message}
                </Typography.Text>
              )}
            </Stack>

            {/* <Flex>
              <Checkbox
                id="expiration"
                aria-labelledby="expiration-label"
                onClick={() => setIsSetExpiration(!isSetExpiration)}
              />
              eslint-disable-next-line jsx-a11y/label-has-associated-control
              <label
                id="expiration-label"
                htmlFor="expiration"
                className="peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                <Typography.Text size={15}>Set Expiration</Typography.Text>
              </label>
            </Flex> */}

            {isSetExpiration && (
              <Stack>
                <Select
                  defaultValue="endOfDay"
                  onValueChange={(value) => setSelectedExpiration(value)}
                >
                  <SelectTrigger className="rounded-md border-border-d600 bg-theme-d800 h-[3.375rem]">
                    <SelectValue placeholder="Select a date" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="endOfDay">End of day</SelectItem>
                      <SelectItem value="setADay">Set a date</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>

                {selectedExpiration !== 'endOfDay' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-1">
                      <DatePicker />
                    </div>
                    <div className="col-span-1">
                      <TimePicker />
                    </div>
                  </div>
                )}
              </Stack>
            )}

            <Stack className="gap-3">
              {!isBid && (
                <Flex className="justify-between">
                  <Typography.Text
                    size={13}
                    className="inline-flex items-center gap-1 text-text-a100"
                  >
                    Your Position
                  </Typography.Text>
                  <Typography.Text size={13}>
                    {betState.type === BetOutcomeType.YES
                      ? askShareYes || 0
                      : askShareNo || 0}
                  </Typography.Text>
                </Flex>
              )}

              <Flex className="justify-between">
                <Typography.Text
                  size={13}
                  className="inline-flex items-center gap-1 text-text-a100"
                >
                  Estimated Cost
                  <Tooltip content={<p>Includes a fee of $0</p>}>
                    <span>
                      <Svg src="/icons/info_outline.svg" />
                    </span>
                  </Tooltip>
                </Typography.Text>
                <Typography.Text size={13}>${estCost}</Typography.Text>
              </Flex>
              {isBid && (
                <Flex className="justify-between">
                  <Typography.Text
                    size={13}
                    className="inline-flex items-center gap-1 text-text-a100"
                  >
                    Payout if
                    <span
                      className={`${betState.type === BetOutcomeType.YES ? 'text-btn-betYes-shadow' : 'text-btn-betNo-shadow'}`}
                    >
                      {betState.type}
                    </span>
                    wins
                    <Tooltip
                      content="This market closes when the outcome occurs.
 Projected payout 2 hours after closing."
                    >
                      <span>
                        <Svg src="/icons/info_outline.svg" />
                      </span>
                    </Tooltip>
                  </Typography.Text>
                  <Flex className="gap-x-0.5">
                    <Typography.Text size={13}>
                      ${Number(amount)}
                    </Typography.Text>
                    {Number(amount) !== 0 && (
                      <Typography.Text
                        size={13}
                        className="text-text-support-green"
                      >
                        (+${payoutCost})
                      </Typography.Text>
                    )}
                  </Flex>
                </Flex>
              )}
            </Stack>

            {isLoggedIn ? (
              <Button
                size="lg"
                className="w-full gap-1"
                variant="stroke_green"
                onClick={handleSubmit(onSubmit)}
              >
                Place bet
              </Button>
            ) : (
              <ConnectButton
                icon="Wallet.svg"
                content="Get Access"
                className="w-full"
              />
            )}
          </Stack>
        ) : (
          <Stack className="gap-y-7">
            <Stack>
              <UpDownButton
                label={isBid ? 'Amount' : 'Shares'}
                placeholder="0"
                name="amount"
                register={register}
                onIncrement={handleAmountIncrement}
                onDecrement={handleAmountDecrement}
                isError={!isLoggedIn || !!errors.amount}
                prefix={isBid ? '$' : ''}
              />
              {!isLoggedIn && (
                <Typography.Text
                  size={13}
                  className="text-text-support-red"
                  weight="medium"
                >
                  Connect your wallet to place an order
                </Typography.Text>
              )}

              {isLoggedIn && errors.amount && (
                <Typography.Text
                  size={13}
                  className="text-text-support-red"
                  weight="medium"
                >
                  {errors.amount.message}
                </Typography.Text>
              )}
            </Stack>

            <Stack className="gap-3">
              {isBid ? (
                <Flex className="justify-between">
                  <Typography.Text
                    size={13}
                    className="inline-flex items-center gap-1 text-text-a100"
                  >
                    Shares
                  </Typography.Text>
                  <Typography.Text size={13}>{shares}</Typography.Text>
                </Flex>
              ) : (
                <Flex className="justify-between">
                  <Typography.Text
                    size={13}
                    className="inline-flex items-center gap-1 text-text-a100"
                  >
                    Your Position
                  </Typography.Text>
                  <Typography.Text size={13}>
                    {betState.type === BetOutcomeType.YES
                      ? askShareYes || 0
                      : askShareNo || 0}
                  </Typography.Text>
                </Flex>
              )}

              <Flex className="justify-between">
                <Typography.Text
                  size={13}
                  className="inline-flex items-center gap-1 text-text-a100"
                >
                  Average Price
                </Typography.Text>
                <Typography.Text size={13}>¢{avgPrice}</Typography.Text>
              </Flex>
              {isBid && (
                <Flex className="justify-between">
                  <Typography.Text
                    size={13}
                    className="inline-flex items-center gap-1 text-text-a100"
                  >
                    Payout if
                    <span
                      className={`${betState.type === BetOutcomeType.YES ? 'text-btn-betYes-shadow' : 'text-btn-betNo-shadow'}`}
                    >
                      {betState.type}
                    </span>
                    wins
                    <Tooltip content="This market closes when the outcome occurs">
                      <span>
                        <Svg src="/icons/info_outline.svg" />
                      </span>
                    </Tooltip>
                  </Typography.Text>
                  <Flex className="gap-x-0.5">
                    <Typography.Text size={13}>
                      ${Math.floor(shares)}
                    </Typography.Text>
                    <Typography.Text
                      size={13}
                      className="text-text-support-green"
                    >
                      {shares - +amount > 0 && (
                        <>
                          (+${(shares === 0 ? 0 : shares - +amount).toFixed(2)})
                        </>
                      )}
                    </Typography.Text>
                  </Flex>
                </Flex>
              )}
              <Flex className="justify-between">
                <Typography.Text
                  size={13}
                  className="inline-flex items-center gap-1 text-text-a100"
                >
                  Slippage Tolerance
                </Typography.Text>
                <TransactionSettingsDialog />
              </Flex>
            </Stack>

            {isLoggedIn ? (
              <Button
                size="lg"
                className="w-full gap-1"
                variant="stroke_green"
                disabled={(isBid && shares === 0) || !isValid}
                onClick={handleSubmit(onSubmit)}
              >
                Place bet
              </Button>
            ) : (
              <ConnectButton
                icon="Wallet.svg"
                content="Get Access"
                className="w-full"
              />
            )}
          </Stack>
        )}
      </Stack>
      <StatusModal
        open={placeOrderModalOpen}
        onOpenChange={setPlaceOrderModalOpen}
        isLoading={isPlaceOrderLoading}
        isSuccess={!isPlaceOrderLoading}
        isError={false}
        title="Success"
        message="Execute order successfully."
        // txs={txsString}
      />
    </div>
  );
};

export default BetAction;
