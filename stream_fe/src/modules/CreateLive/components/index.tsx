'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useSelector } from 'react-redux';

import Create from '@/components/Create';
import { livestreamDetailMock2 } from '@/mocks/mockLivestreamDetail';
import Information from '@/modules/LivestreamDetail/components/Information';
import { MarketsWatchList } from '@/modules/MarketDetails/components/WatchList';
import { selectProfile } from '@/store/profileSlice';

import type { LivestreamFormData } from '../schema';
import { livestreamSchema } from '../schema';
import CreateLiveFrom from './CreateLiveFrom';

const CreateLivePage = () => {
  const { isLoggedIn } = useSelector(selectProfile);
  const methods = useForm<LivestreamFormData>({
    resolver: zodResolver(livestreamSchema),
    mode: 'onChange',
    defaultValues: {
      streamOption: 'camera',
      streamTime: '3 Hours',
      externalLinks: [],
    },
  });

  const { control } = methods;
  const formValues = useWatch({ control });
  const dynamicLivestreamDetail = {
    ...livestreamDetailMock2,
    title: formValues.streamTitle || livestreamDetailMock2.title,
    type: formValues.category || livestreamDetailMock2.type,
    description: formValues.rule || livestreamDetailMock2.description,
    about: formValues.about || livestreamDetailMock2.about,
    bets: [],
  };

  return (
    <FormProvider {...methods}>
      <div className="flex ">
        <div className="flex-1 flex">
          <div className="hidden-mobile sticky top-2 lg:top-[4.75rem]">
            {isLoggedIn && <MarketsWatchList />}
          </div>
          <Information livestreamDetail={dynamicLivestreamDetail} />
        </div>
        <div className="w-[451px]">
          <div className="p-3 bg-theme-d800">
            <Create />
          </div>
          <CreateLiveFrom />
        </div>
      </div>
    </FormProvider>
  );
};

export default CreateLivePage;
