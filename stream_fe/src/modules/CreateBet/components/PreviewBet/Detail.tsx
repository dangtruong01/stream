import { format } from 'date-fns';
import { CirclePlus, SquareArrowOutUpRight } from 'lucide-react';
import Image from 'next/image';

import Flex from '@/components/common/Flex';
import IconButton from '@/components/common/IconButton';
import Stack from '@/components/common/Stack';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { defaultImg } from '@/constants/defaultImg';
import { toEST } from '@/utils/toEST';

import type { IOutcomeData } from '../../../../services/markets/types';

interface IPreviewBetDetailProps {
  name: string;
  image?: string;
  startDate: Date;
  betType?: string;
  outcomes?: IOutcomeData[];
}

export default function PreviewBetDetail({
  name,
  image,
  startDate,
  betType,
  outcomes,
}: Readonly<IPreviewBetDetailProps>) {
  const getImageSrc = (img: string | null | undefined) => {
    if (img && typeof img === 'string' && img !== '') {
      return img;
    }
    return defaultImg;
  };
  return (
    <div>
      <Stack className="gap-y-0">
        <Flex className="mb-3">
          <Flex className="gap-1">
            <Svg src="/icons/monetization.svg" />
            <Typography.Text
              className="text-text-a100 inline-flex items-center gap-1"
              size={15}
            >
              $0 bet
            </Typography.Text>
          </Flex>
          <Separator orientation="vertical" className="h-3 bg-borderMain" />
          <Flex className="gap-1">
            <Svg src="/icons/clock.svg" />
            <Typography.Text
              className="text-text-a100 inline-flex items-center gap-1"
              size={15}
            >
              {format(toEST(new Date(startDate)), 'MMM dd, yyyy')}
            </Typography.Text>
          </Flex>
        </Flex>
        <Flex className="items-start justify-between gap-3 mb-2">
          <Flex className="gap-3">
            <div className="relative size-[3.75rem] aspect-1 rounded-md overflow-hidden">
              <Image
                src={getImageSrc(image)}
                width={60}
                height={60}
                alt="Create bet thumbnail"
                className="object-cover"
                priority
              />
            </div>

            <Typography.Heading
              size={28}
              className="hidden-mobile shrink-[999] leading-9"
            >
              {name || '--'}
            </Typography.Heading>
          </Flex>

          <Flex className="gap-0">
            <IconButton isRounded>
              <CirclePlus size={16} className="text-text-a100" />
            </IconButton>
            <IconButton isRounded>
              <SquareArrowOutUpRight size={16} className="text-text-a100" />
            </IconButton>
          </Flex>
        </Flex>

        <Typography.Heading
          size={28}
          className="hidden-PC line-clamp-2 shrink-[999]"
        >
          {name || '--'}
        </Typography.Heading>

        <Flex className="items-center">
          <Typography.Heading className="text-text" size={20}>
            --%
          </Typography.Heading>

          <div>
            <Typography.Text
              className="text-text inline-flex items-center gap-1"
              size={15}
            >
              chance{' '}
              <Typography.Text tag="span" className="text-text-a100" size={15}>
                0
              </Typography.Text>
              <span>
                <Svg
                  src="/icons/info_outline.svg"
                  className="text-icon-subtle"
                />
              </span>
            </Typography.Text>
          </div>
        </Flex>
      </Stack>

      {(() => {
        switch (betType) {
          case 'yesno':
            return (
              <Flex>
                <Typography.Text>Orderbook</Typography.Text>
              </Flex>
            );
          case 'multi':
            return (
              <Stack className="gap-3">
                <Stack className="gap-0">
                  <Flex className="hidden-mobile w-full justify-between border-b border-border-d600 py-1">
                    <Typography.Text size={13} className="text-text-a100">
                      Outcome
                    </Typography.Text>

                    <Flex className="w-[21.25rem]">
                      <Typography.Text size={13} className="text-text-a100">
                        %Chance
                      </Typography.Text>
                    </Flex>
                  </Flex>

                  {outcomes?.map((outcome, index) => {
                    return (
                      <Flex
                        key={outcome.name + index.toString()}
                        className="flex flex-col lg:flex-row gap-0 justify-between w-full py-4 border-b border-border-d600"
                      >
                        <div className="w-full">
                          <div className="flex flex-col lg:flex-row justify-between w-full">
                            <Flex className="w-full justify-between pb-3 lg:pb-0">
                              <Flex>
                                <div className="relative size-11 rounded-md overflow-hidden">
                                  {outcome.image ? (
                                    <Image
                                      src={outcome.image || defaultImg}
                                      alt="outcome thumbnail"
                                      fill
                                      className="object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-gray-300" />
                                  )}
                                </div>
                                <Stack className="items-start">
                                  <Typography.Text size={15} weight="medium">
                                    {outcome.name}
                                  </Typography.Text>
                                  <Typography.Text
                                    size={13}
                                    className="text-text-a100"
                                  >
                                    {outcome.condition}
                                  </Typography.Text>
                                </Stack>
                              </Flex>

                              <Flex className="lg:w-[9.875rem] items-center gap-1">
                                <Typography.Text size={18} weight="medium">
                                  --%
                                </Typography.Text>
                                <Typography.Text
                                  size={13}
                                  className="text-text-support-green"
                                >
                                  --
                                </Typography.Text>
                              </Flex>
                            </Flex>
                          </div>
                        </div>
                        <Flex className="w-full lg:w-[14.375rem] justify-center">
                          <Button variant="bet_yes" className="w-full">
                            Yes
                          </Button>

                          <Button variant="bet_no" className="w-full">
                            No
                          </Button>
                        </Flex>
                      </Flex>
                    );
                  })}
                </Stack>
              </Stack>
            );
          default:
            return null;
        }
      })()}
    </div>
  );
}
