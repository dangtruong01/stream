'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { addWeeks } from 'date-fns';
import { Plus } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { CreateBetFormModule } from '@/modules/CreateBet/components/CreateBetForm';
import { createBetSchema } from '@/modules/CreateBet/schema';
import { eventService } from '@/services/event';
import type {
  IFormattedCreateBetData,
  IFormattedCreateBetParams,
} from '@/services/markets/types';
import { useCreateBetStore } from '@/store/useCreateBetStore';
import {
  dateToMilliseconds,
  getEpochAtMidnightEST,
} from '@/utils/dateToMilliseconds';
import { convertTimeToMilliseconds } from '@/utils/timeToMilliseconds';
import { toEST } from '@/utils/toEST';

const CreateBetDialog = () => {
  const { setCreateBetData } = useCreateBetStore();
  const [startTimeSeconds, setStartTimeSeconds] = React.useState(0);
  const [endTimeSeconds, setEndTimeSeconds] = React.useState(0);
  const createMarketSchema = createBetSchema(startTimeSeconds, endTimeSeconds);
  const [isOpen, setIsOpen] = useState(false);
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

  const { mutate: createBetMutate, isPending: isCreateBetLoading } =
    useMutation({
      mutationFn: (data: IFormattedCreateBetParams) =>
        eventService.createEvent(data),
      onSuccess: () => {
        setIsOpen(false);
        methods.reset();
        toast.success('Created bet successfully!');
      },
      onError: (err: IErrorResponse) => {
        console.error(err);
        toast.error('Created bet failed!');
      },
    });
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
    setCreateBetData(formattedData as any);
    createBetMutate(formattedData);
  };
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
  return (
    <FormProvider {...methods}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger className="basis-2/3" asChild>
          <Button variant="bet_yes_active" className="w-full">
            <Plus className="w-5 h-5 mr-2" />
            Create bet
          </Button>
        </DialogTrigger>
        <DialogContent hideCloseButton className="max-h-[calc(100vh-24px)]">
          <div className="pb-20">
            <CreateBetFormModule isLive />
          </div>
          <DialogFooter className="z-20 lg:p-4 absolute bottom-0 w-full left-0">
            <Button
              variant="terriary"
              onClick={() => methods.reset()}
              className="basis-1/2"
            >
              Clear All
            </Button>

            <Button
              onClick={methods.handleSubmit(handleCreateBet)}
              variant="stroke_green"
              disabled={isCreateBetLoading || !formState.isValid}
              className="basis-1/2"
            >
              {isCreateBetLoading ? 'Creating Bet' : 'Create Bet'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
};

export default CreateBetDialog;
