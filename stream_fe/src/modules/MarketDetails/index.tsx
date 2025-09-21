'use client';

import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { SquareArrowOutUpRight } from 'lucide-react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { AddWatchListButton } from '@/components/common/AddWatchListButton';
import CopyButton from '@/components/common/CopyButton/CopyButton';
import Flex from '@/components/common/Flex';
import { FormatNumber } from '@/components/common/FormatNumber';
import { SectionIndicator } from '@/components/common/SectionIndicatorWrapper';
import Stack from '@/components/common/Stack';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Accordion } from '@/components/ui/accordion';
import { Drawer, DrawerContent } from '@/components/ui/drawer';
import { Separator } from '@/components/ui/separator';
import { CHART_COLORS } from '@/constants/colors';
import { defaultImg } from '@/constants/defaultImg';
import { useEventContext } from '@/contexts/eventContext';
import { BetOutcomeType } from '@/enums/bet-status';
import { useEventDetail } from '@/hooks/useEventDetail';
import { MarketService } from '@/services/markets';
import { setBet } from '@/store/betSlice';
import { selectProfile } from '@/store/profileSlice';
import { handleBignumber } from '@/utils/handleBignumber';
import { toEST } from '@/utils/toEST';

import { MarketsAbout } from './components/About';
import ChartEvent from './components/Detail/ChartEvent';
import MultiOutcome from './components/Detail/MultiOutcome';
import { MarketsRelateMarket } from './components/RelateMarket';
import { MarketsWatchList } from './components/WatchList';

const MarketsDetail = dynamic(() => import('./components/Detail/Detail'), {
  ssr: false,
});
const MarketsRulesSummary = dynamic(
  () => import('./components/RulesSummary/RulesSummary'),
  {
    ssr: false,
  },
);

const MarketsActionForm = dynamic(
  () => import('@/modules/MarketDetails/components/ActionForm/ActionForm'),
  {
    ssr: false,
  },
);

const LevelSection = dynamic(
  () => import('./components/LevelSection/LevelSection'),
  {
    ssr: false,
  },
);
interface MarketsModuleProps {
  id: string;
}

export default function MarketDetailsModule({ id }: MarketsModuleProps) {
  const formContainerRef = useRef<HTMLDivElement | null>(null);
  const topPageRef = useRef<HTMLDivElement>(null);
  const ruleSummaryRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const relateMarketRef = useRef<HTMLDivElement>(null);
  const ideaRef = useRef<HTMLDivElement>(null);
  const { isLoggedIn } = useSelector(selectProfile);
  const { selectedMarketId, onChangeMarket } = useEventContext();
  const dispatch = useDispatch();
  const betState = useSelector((state: any) => state.bet);
  const { data: eventDetail } = useEventDetail(id);
  useEffect(() => {
    if (eventDetail?.markets?.length && !selectedMarketId) {
      onChangeMarket(eventDetail.markets[0].id);
    }
  }, [eventDetail, selectedMarketId]);
  const { data: marketDetailData } = useQuery({
    queryKey: ['marketDetail', selectedMarketId],
    queryFn: async () => MarketService.getMarketDetails(selectedMarketId || ''),
    enabled: !!selectedMarketId,
    refetchInterval: 5000,
  });
  // Init bet state when marketDetailData is loaded
  useEffect(() => {
    if (!marketDetailData) return;
    const yesOutcome = marketDetailData.outcomes.find(
      (outcome) => outcome.type === BetOutcomeType.YES,
    );
    const noOutcome = marketDetailData.outcomes.find(
      (outcome) => outcome.type === BetOutcomeType.NO,
    );

    dispatch(
      setBet({
        id: marketDetailData.id,
        outcomeYesId: marketDetailData.outcomes.find(
          (outcome) => outcome.type === BetOutcomeType.YES,
        )?.id,
        outcomeNoId: marketDetailData.outcomes.find(
          (outcome) => outcome.type === BetOutcomeType.NO,
        )?.id,
        type: betState.type ?? BetOutcomeType.YES,
        isBid: true,
        bidPriceYes: yesOutcome?.bidPrice || 0,
        bidPriceNo: noOutcome?.bidPrice || 0,
        askPriceYes: yesOutcome?.askPrice || 0,
        askPriceNo: noOutcome?.askPrice || 0,
      }),
    );
  }, [marketDetailData, dispatch]);

  useEffect(() => {
    const handleResize = () => {
      if (formContainerRef.current) {
        formContainerRef.current.style.setProperty(
          'bottom',
          `env(safe-area-inset-bottom)`,
        );
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
      handleResize(); // Initial call in case the keyboard is already open
    }

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
    };
  }, []);
  if (!eventDetail) return null;
  const renderEventTitle = () => {
    if (eventDetail.type === 'single') {
      return (
        <div className="flex items-center gap-x-1">
          <span className="text-text text-2xl font-semibold">
            {Number(
              handleBignumber.divideDecimal(marketDetailData?.yesPrice || 0),
            )}
            %
          </span>
          <span className="text-text font-normal text-sm"> chance</span>
          {/* TODO: snapshot analytics */}
          {/* <span>+2%</span> */}
        </div>
      );
    }
    return (
      <div className="flex gap-x-2 flex-wrap">
        {eventDetail.markets.slice(0, 4).map((market, index) => {
          return (
            <div
              key={market.id}
              className={`relative pl-2 text-xs font-medium flex gap-x-0.5 before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-4 before:w-0.5 before:rounded-lg ${
                CHART_COLORS.tailwind[index % CHART_COLORS.tailwind.length]
              }`}
            >
              {market.name}{' '}
              {Number(handleBignumber.divideDecimal(market.yesPrice || 0))}%
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <Drawer>
      <Flex className="items-start gap-0">
        <div className="hidden-mobile sticky top-2 lg:top-[4.75rem]">
          {isLoggedIn && <MarketsWatchList />}
        </div>

        <Flex className="transition-all shrink-[100] items-start w-full gap-0">
          <Stack className="shrink-[100] max-w-[49.375rem] w-full mx-auto gap-y-8 p-5">
            <SectionIndicator section="/" ref={topPageRef}>
              <Stack className="gap-y-0 mb-4">
                <Flex className="mb-3">
                  <Flex className="gap-1">
                    <Svg src="/icons/monetization.svg" />
                    <Typography.Text
                      className="text-text-a100 inline-flex items-center gap-1"
                      size={15}
                    >
                      $
                      <FormatNumber
                        number={
                          handleBignumber.divideDecimal(
                            eventDetail.volume,
                            6,
                          ) || 0
                        }
                        tag="span"
                      />{' '}
                      Vol
                    </Typography.Text>
                  </Flex>
                  <Separator
                    orientation="vertical"
                    className="h-3 bg-borderMain"
                  />
                  <Flex className="gap-1">
                    <Svg src="/icons/clock.svg" />
                    <Typography.Text
                      className="text-text-a100 inline-flex items-center gap-1"
                      size={15}
                    >
                      {format(
                        toEST(new Date(eventDetail.startTime * 1000)),
                        'MMM dd, yyyy',
                      )}
                    </Typography.Text>
                  </Flex>
                </Flex>
                <Flex className="items-start justify-between gap-3 mb-2">
                  <Flex className="gap-3">
                    <div className="relative size-[3.75rem] aspect-1 rounded-md overflow-hidden">
                      <Image
                        src={eventDetail.image || defaultImg}
                        fill
                        alt=""
                        objectFit="cover"
                      />
                    </div>
                    <Typography.Heading
                      size={28}
                      className="line-clamp-2 shrink-[999] leading-9"
                    >
                      {eventDetail.name}
                    </Typography.Heading>
                  </Flex>

                  <Flex className="gap-0">
                    <AddWatchListButton
                      bet={eventDetail}
                      showText={false}
                      size={24}
                    />
                    <CopyButton
                      tooltipContent="Copy bet link"
                      content={window.location.href}
                      icon={
                        <SquareArrowOutUpRight
                          size={20}
                          className="text-text-a100"
                        />
                      }
                      iconClassName="p-1"
                    />
                  </Flex>
                </Flex>
              </Stack>
              {renderEventTitle()}
              <ChartEvent bet={eventDetail} />
              {eventDetail?.type === 'single' ? (
                <div>
                  {marketDetailData && (
                    <MarketsDetail bet={marketDetailData} type="single" />
                  )}
                </div>
              ) : (
                <div>
                  {eventDetail?.markets?.length > 1 && (
                    <div>
                      <div className="flex justify-between text-text-a100 items-center text-[13px] font-medium h-10 border-b border-border-d600">
                        <div className="flex flex-1 justify-between pr-6">
                          <p className="">Outcome</p>
                          <p>%Chance</p>
                        </div>
                        <p className="w-[230px]" />
                      </div>
                      <Accordion
                        type="single"
                        collapsible
                        onValueChange={onChangeMarket}
                      >
                        {eventDetail.markets.map((market) => (
                          <MultiOutcome
                            key={market.id}
                            market={market}
                            onChangeMarket={onChangeMarket}
                            imgEvent={eventDetail.image}
                          />
                        ))}
                      </Accordion>
                    </div>
                  )}
                </div>
              )}
            </SectionIndicator>
            <SectionIndicator section="rule-summary" ref={ruleSummaryRef}>
              <MarketsRulesSummary
                desc={eventDetail?.conditions_str || ''}
                openOn={eventDetail?.startTime}
                closeOn={eventDetail?.endTime}
                payoutOn={eventDetail?.payoutTime}
                category={eventDetail?.category}
              />
            </SectionIndicator>

            <SectionIndicator section="about" ref={aboutRef}>
              <MarketsAbout
                desc={eventDetail?.description}
                source={eventDetail?.sources}
              />
            </SectionIndicator>

            <SectionIndicator section="relate-market" ref={relateMarketRef}>
              <MarketsRelateMarket
                marketId={id}
                categories={eventDetail?.category}
              />
            </SectionIndicator>

            <SectionIndicator section="idea" ref={ideaRef}>
              <LevelSection />
            </SectionIndicator>
          </Stack>

          <DrawerContent
            className="block lg:hidden min-h-[70vh]"
            ref={formContainerRef}
          >
            <MarketsActionForm
              selectedMarketId={selectedMarketId || ''}
              image={marketDetailData?.image}
              startTime={marketDetailData?.startTime || 0}
              endTime={marketDetailData?.endTime || 0}
              payoutOn={marketDetailData?.payoutTime || 0}
              name={marketDetailData?.name}
              imgEvent={eventDetail?.image}
            />
          </DrawerContent>
          <div className="hidden lg:flex sticky top-2 lg:top-[4.75rem]">
            <MarketsActionForm
              selectedMarketId={selectedMarketId || ''}
              image={marketDetailData?.image}
              startTime={marketDetailData?.startTime || 0}
              endTime={marketDetailData?.endTime || 0}
              payoutOn={marketDetailData?.payoutTime || 0}
              name={marketDetailData?.name}
              imgEvent={eventDetail?.image}
            />
          </div>
        </Flex>
      </Flex>
    </Drawer>
  );
}
