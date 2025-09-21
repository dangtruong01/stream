'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { addWeeks } from 'date-fns';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import React, { useDeferredValue, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';

import Container from '@/components/common/Container';
import Stack from '@/components/common/Stack';
import Typography from '@/components/common/Typography';
import Create from '@/components/Create';
import useWindowSize from '@/hooks/common/useWindowSize';
import { createBetSchema } from '@/modules/CreateBet/schema';
import { eventService } from '@/services/event';
import { selectProfile } from '@/store/profileSlice';
import { toEST } from '@/utils/toEST';

import Flex from '../../components/common/Flex';
import { StatusModal } from '../../components/common/StatusModal';
import { Button } from '../../components/ui/button';
import type {
  IFormattedCreateBetData,
  IFormattedCreateBetParams,
} from '../../services/markets/types';
import {
  dateToMilliseconds,
  getEpochAtMidnightEST,
} from '../../utils/dateToMilliseconds';
import { convertTimeToMilliseconds } from '../../utils/timeToMilliseconds';

const PreviewBetModule = dynamic(
  () => import('./components/PreviewBet/PreviewBet'),
  {
    ssr: false,
  },
);
const CreateBetFormModule = dynamic(
  () => import('./components/CreateBetForm/CreateBetForm'),
  {
    ssr: false,
  },
);
const CreateBetModule = () => {
  const { isMobile } = useWindowSize();

  // STATES
  const [confirmCreateBetModalOpen, setConfirmCreateBetModalOpen] =
    React.useState({
      isOpen: false,
      message: '',
    });
  const [step, setStep] = React.useState(false);
  const [startTimeSeconds, setStartTimeSeconds] = React.useState(0);
  const [endTimeSeconds, setEndTimeSeconds] = React.useState(0);

  const { isLoggedIn } = useSelector(selectProfile);

  const createMarketSchema = createBetSchema(startTimeSeconds, endTimeSeconds);

  // FORM HANDLERS
  const methods = useForm<IFormattedCreateBetData>({
    resolver: zodResolver(createMarketSchema),
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      image: '',
      startDate: new Date(),
      startClock: toEST(new Date()),
      startTime: dateToMilliseconds(new Date()),
      endDate: addWeeks(new Date(), 1),
      endClock: toEST(addWeeks(new Date(), 1)),
      endTime: dateToMilliseconds(addWeeks(new Date(), 1)),
      category: [],
      betType: 'yesno',
      markets: [
        { name: '', condition: '', image: '' },
        { name: '', condition: '', image: '' },
      ],
      description: '',
      sources: [],
      collateralToken: '',
      conditions: '',
    },
  });
  const { setValue, formState } = methods;
  const formValues = methods.watch();
  const { startDate, startClock, endDate, endClock } = formValues;
  const deferredFormData = useDeferredValue(formValues);
  const router = useRouter();

  const {
    mutate: createBetMutate,
    isPending: isCreateBetLoading,
    isSuccess: isCreateBetSuccess,
    isError: isCreateBetError,
    data: createBetData,
  } = useMutation({
    mutationFn: (data: IFormattedCreateBetParams) =>
      eventService.createEvent(data),
    onSuccess: () => {
      setConfirmCreateBetModalOpen({
        isOpen: true,
        message: 'Bet created successfully',
      });
      // setTxsString('fakeTXSString');
      methods.reset();
    },
    onError: (err: IErrorResponse) => {
      setConfirmCreateBetModalOpen({
        isOpen: true,
        message: err?.response?.data?.meta?.message,
      });
    },
  });
  const { data: marketData } = useQuery({
    queryKey: ['market', createBetData?.data?.id],
    queryFn: () => eventService.getEventDetails(createBetData!.data.id),
    enabled: !!createBetData?.data?.id && isCreateBetSuccess,
  });
  // FUNCTIONS
  const handleCreateBet = (data: IFormattedCreateBetData) => {
    const { category, ...rest } = data;
    const categoryNames = (category ?? [{ name: 'All' }]).map(
      (item) => item.name,
    );
    const formattedData = {
      ...rest,
      category: categoryNames,
      startTime: startTimeSeconds,
      endTime: endTimeSeconds,
      markets: data.betType === 'yesno' ? [] : [...data.markets],
      type: (data.betType === 'yesno' ? 'single' : 'multiple') as
        | 'single'
        | 'multiple',
    };
    setConfirmCreateBetModalOpen({
      isOpen: true,
      message: 'Your bet is being created.',
    });
    createBetMutate(formattedData);
  };

  // EFFECTS
  useEffect(() => {
    if (!startDate || !startClock || !endClock || !endDate) return;
    const startTimeSecs =
      getEpochAtMidnightEST(
        `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`,
      ) +
      convertTimeToMilliseconds(
        `${String(startClock.getHours()).padStart(2, '0')}:${String(startClock.getMinutes()).padStart(2, '0')}`,
      ) /
        1000;
    const endTimeSecs =
      getEpochAtMidnightEST(
        `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`,
      ) +
      convertTimeToMilliseconds(
        `${String(endClock.getHours()).padStart(2, '0')}:${String(endClock.getMinutes()).padStart(2, '0')}`,
      ) /
        1000;

    setStartTimeSeconds(startTimeSecs);
    setValue('startTime', startTimeSecs);
    setEndTimeSeconds(endTimeSecs);
    setValue('endTime', endTimeSecs);
  }, [startDate, startClock, endClock, endDate, setValue]);

  useEffect(() => {
    if (Object.keys(methods.formState.errors).length > 0) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }, [methods.formState.errors]);

  return (
    <>
      <FormProvider {...methods}>
        <Container size="sm" className="bg-theme-d700py-5 block lg:hidden">
          <Stack className="gap-y-5">
            <Typography.Heading size={28}>Create Bet</Typography.Heading>
            <Flex>
              <div className="flex-1 h-1 w-full bg-bg-r_50 rounded-lg" />
              <div
                className={`flex-1 h-1 w-full ${step ? 'bg-bg-r_50' : 'bg-bg-dyb'} rounded-lg`}
              />
            </Flex>
            {step ? (
              <PreviewBetModule data={deferredFormData} />
            ) : (
              <CreateBetFormModule />
            )}

            {!step && (
              <>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    setStep(!step);
                    window.scrollTo({
                      top: 0,
                      behavior: 'smooth',
                    });
                  }}
                >
                  Preview Bet
                </Button>
                <Button
                  className="w-full"
                  variant="terriary"
                  size="lg"
                  onClick={() => methods.reset()}
                >
                  Clear All
                </Button>
              </>
            )}

            {step && (
              <>
                <Button
                  className="w-full"
                  size="lg"
                  variant="stroke_green"
                  disabled={!isLoggedIn}
                  onClick={() => {
                    methods.handleSubmit(handleCreateBet)();

                    if (isMobile) {
                      if (Object.keys(methods.formState.errors).length > 0) {
                        setStep(!step);
                      }
                    }
                  }}
                >
                  Create Bet
                </Button>

                <Button
                  className="w-full"
                  size="lg"
                  variant="terriary"
                  onClick={() => {
                    setStep(!step);
                    window.scrollTo({
                      top: 0,
                      behavior: 'smooth',
                    });
                  }}
                >
                  Back
                </Button>
              </>
            )}
          </Stack>
        </Container>
        <div className="hidden lg:block">
          <Flex className="relative transition-all shrink-[100] items-start w-full gap-0 bg-bg-primary">
            <PreviewBetModule data={deferredFormData} />
            <div>
              <div className="px-3 border-l border-border-d600 py-3 bg-theme-d800">
                <Create />
              </div>
              <CreateBetFormModule />
            </div>
          </Flex>
          <div className="fixed left-0 w-screen bottom-0 bg-theme-d800 shadow-create-bet-shadow hidden lg:flex">
            <div className="flex space-x-2 justify-end w-full p-4">
              <Button variant="terriary" onClick={() => methods.reset()}>
                Clear All
              </Button>

              <Button
                onClick={methods.handleSubmit(handleCreateBet)}
                variant="stroke_green"
                disabled={isCreateBetLoading || !formState.isValid}
              >
                {isCreateBetLoading ? 'Creating Bet' : 'Create Bet'}
              </Button>
            </div>
          </div>
        </div>
      </FormProvider>

      <StatusModal
        open={confirmCreateBetModalOpen.isOpen}
        onOpenChange={() => {
          setConfirmCreateBetModalOpen({ isOpen: false, message: '' });
          if (createBetData?.statusCode === 200 && marketData) {
            router.push(`/markets/${marketData.id}`);
          }
        }}
        isLoading={isCreateBetLoading}
        isSuccess={isCreateBetSuccess && createBetData.statusCode === 200}
        isError={isCreateBetError}
        title={(() => {
          // if is being created title is bet title
          if (isCreateBetLoading) return formValues.name;
          if (isCreateBetSuccess && createBetData.statusCode === 200)
            return 'Bet Created';
          if (isCreateBetError) return 'Bet Creation Failed';
          return '';
        })()}
        message={(() => {
          if (isCreateBetLoading) return 'Your bet is being created.';
          if (isCreateBetSuccess && createBetData.statusCode === 200)
            return 'Your bet has been created.';
          if (isCreateBetError)
            return (
              confirmCreateBetModalOpen.message ||
              'Your bet has not been created.'
            );
          return '';
        })()}
        // txs={txsString}
      />
    </>
  );
};
export default CreateBetModule;
