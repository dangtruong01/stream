import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import { ChevronLeft, ChevronRight, DicesIcon, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { EffectCoverflow, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import Flex from '@/components/common/Flex';
import { Badge } from '@/components/ui/badge';
import { livestreamsList } from '@/mocks/mockListLiveStream';
import { getRandomNumber } from '@/utils/random';

const LivestreamsSwiper = () => {
  return (
    <div className="w-full pb-11 pt-14">
      <Swiper
        effect="coverflow"
        grabCursor
        centeredSlides
        loop
        slidesPerView="auto"
        spaceBetween={-200}
        coverflowEffect={{
          rotate: 0,
          stretch: 0,
          depth: 170,
          modifier: 2.5,
        }}
        pagination={{ el: '.swiper-pagination', clickable: true }}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        }}
        modules={[EffectCoverflow, Navigation]}
        className="swiper_container max-h-[350px]"
      >
        {livestreamsList.map((slide) => (
          <SwiperSlide key={slide.id} className="max-w-[500px] max-h-[350px]">
            <div className="relative w-full h-full rounded-lg overflow-hidden shadow-lg bg-gray-800 flex flex-col">
              <Link href={`/livestream/${slide.id}`} className="h-[255px]">
                <img
                  src={slide.thumbnailUrl}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 text-white flex gap-x-2">
                  <div className="bg-text-support-red font-bold py-1 px-2 text-xs rounded-md">
                    LIVE
                  </div>
                  <div className="flex gap-x-1.5 text-xs items-center px-2 font-semibold bg-gray-900/50 backdrop-blur-sm rounded-md">
                    <Users size={12} />
                    <p className="font-semibold">{slide.viewers}</p>
                  </div>
                </div>
              </Link>

              <div className="p-3 flex gap-x-3">
                <Image
                  width={36}
                  height={36}
                  alt="img"
                  src={slide.author.avatar}
                  className="rounded-full size-9 object-contain"
                />
                <div>
                  <p className="line-clamp-1 text-white font-semibold text-14">
                    {slide.title}
                  </p>
                  <p className="text-text-a100 text-[11px]">{slide.username}</p>
                  <Flex className="text-text-sublest mt-3">
                    <Badge variant="green">{slide.volume}</Badge>
                    <Badge variant="default">
                      <DicesIcon className="size-4 text-text-a100" />
                      <p>{getRandomNumber(4, 569)} Bets</p>
                    </Badge>
                  </Flex>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}

        <div className="slider-controler">
          <div className="swiper-button-prev slider-arrow">
            <ChevronLeft size={4} className="text-white size-4 p-2" />
          </div>
          <div className="swiper-button-next slider-arrow">
            <ChevronRight size={4} className="text-white size-4 p-2" />
          </div>
          <div className="swiper-pagination" />
        </div>
      </Swiper>
    </div>
  );
};

export default LivestreamsSwiper;
