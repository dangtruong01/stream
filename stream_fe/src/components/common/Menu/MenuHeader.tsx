'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ArrowDownUp, ClipboardClock, RefreshCcw } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next-nprogress-bar';
import React, { useRef, useState } from 'react';
import { VisuallyHidden } from 'react-aria';
import { useSelector } from 'react-redux';
import { EffectCards } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import { useWallet } from '@/components/connectWallet/useWallet';
import { NotificationDrawer } from '@/components/Login/Notification';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip } from '@/components/ui/tooltip';
import { USDC_DECIMALS } from '@/constants';
import { menuListLogin, navList } from '@/constants/navList';
import useBalance from '@/hooks/useBalance';
import { selectProfile } from '@/store/profileSlice';
import { handleBignumber } from '@/utils/handleBignumber';

import { CustomAvatar } from '../CustomAvatar';
import Flex from '../Flex';
import { FormatNumber } from '../FormatNumber';
import Stack from '../Stack';
import Svg from '../Svg';
import Typography from '../Typography';

interface MenuItemProps {
  item: {
    slug: string;
    onClick?: () => void;
    icon: any;
    title: string;
  };
  className?: string;
}
interface ActionProps {
  handleNextSlide: () => void;
  setIsOpenMenu: React.Dispatch<React.SetStateAction<boolean>>;
}
interface MenuHeaderProps {
  setIsOpenMenu: React.Dispatch<React.SetStateAction<boolean>>;
}
export const MenuItem = ({ item, className }: MenuItemProps) => {
  const router = useRouter();
  const handleClick = () => {
    if (item.slug === 'theme') {
      return;
    }
    if (item.onClick) {
      item.onClick();
    } else {
      router.push(`/${item.slug}`);
    }
  };
  return (
    <button
      className={`px-2 py-3 lg:py-2 cursor-pointer flex rounded-md w-full ${className}`}
      onClick={handleClick}
    >
      <div className="flex gap-x-2.5 items-center w-full">
        <span className="size-6 flex items-center justify-center">
          {item.icon}
        </span>
        <Typography.Text size={15} weight="medium" className="text-white">
          {item.title}
        </Typography.Text>
      </div>
    </button>
  );
};
const Wallet: React.FC<ActionProps> = ({ handleNextSlide, setIsOpenMenu }) => {
  const balance = useBalance();
  const queryClient = useQueryClient();
  const { profile } = useSelector(selectProfile);
  const closeDialog = () => {
    setIsOpenMenu(false);
  };
  return (
    <div className="p-4 !text-primary-a500 bg-theme-d900 dark:bg-bg-balance rounded-lg relative overflow-hidden">
      <Flex className="z-10 relative mb-0.5 justify-between">
        <Flex>
          <Typography.Text
            size={13}
            weight="medium"
            className="!text-primary-a500-subtle"
          >
            Wallet Balance
          </Typography.Text>
          <Tooltip content="Refresh balance">
            <button
              className="cursor-pointer"
              onClick={() =>
                queryClient.refetchQueries({
                  queryKey: [['useBalance', profile?.address], ['user-infor']],
                })
              }
            >
              <RefreshCcw size={12} className="text-white" />
            </button>
          </Tooltip>
        </Flex>
        <button onClick={handleNextSlide}>
          <ArrowDownUp size={16} className="text-white" />
        </button>
      </Flex>
      <Typography.Heading
        weight="semibold"
        size={24}
        className="!text-primary-a500 flex"
      >
        $<FormatNumber number={balance || 0} />
      </Typography.Heading>
      <Flex className="mt-5 relative z-10">
        <Link href="/deposit" className="flex-1" onClick={closeDialog}>
          <Button
            variant="bet_yes"
            size="medium"
            className="w-full bg-primary-a500 text-black"
          >
            Deposit
          </Button>
        </Link>
        <Link href="/deposit" className="flex-1" onClick={closeDialog}>
          <Button variant="stroke_green" size="medium" className=" w-full ">
            <Typography.Text
              size={14}
              weight="semibold"
              className="!text-primary-a500"
            >
              Transfer
            </Typography.Text>
          </Button>
        </Link>
        <Link href="/profile?tab=activity">
          <Button variant="stroke_green" size="medium" className="">
            <ClipboardClock size={16} />
          </Button>
        </Link>
      </Flex>
      <div className="absolute bottom-1 -left-2 mix-blend-color-burn blur-sm z-0">
        <Image
          src="/icons/FlareBlue.svg"
          alt="flare"
          width={147}
          height={108}
        />
      </div>
    </div>
  );
};
const Portfolio: React.FC<ActionProps> = ({
  handleNextSlide,
  setIsOpenMenu,
}) => {
  const { profile } = useSelector(selectProfile);
  const queryClient = useQueryClient();
  const closeDialog = () => {
    setIsOpenMenu(false);
  };
  return (
    <div className="p-4 !text-primary-a500 bg-theme-d800 dark:bg-r-95 rounded-lg relative overflow-hidden">
      <Flex className="z-10 relative mb-0.5 justify-between">
        <Flex>
          <Typography.Text size={13} weight="medium">
            Portfolio
          </Typography.Text>
          <Tooltip content="Refresh balance">
            <button
              className="cursor-pointer"
              onClick={() =>
                queryClient.refetchQueries({
                  queryKey: [['useBalance', profile?.address], ['user-infor']],
                })
              }
            >
              <RefreshCcw size={12} className="text-white" />
            </button>
          </Tooltip>
        </Flex>
        <button onClick={handleNextSlide}>
          <ArrowDownUp size={16} className="text-white" />
        </button>
      </Flex>
      <Typography.Heading
        weight="semibold"
        size={24}
        className="!text-primary-a500 flex"
      >
        $
        <FormatNumber
          number={
            handleBignumber.divideDecimal(profile?.balance, USDC_DECIMALS) || 0
          }
        />
      </Typography.Heading>
      <Flex className="mt-5 relative z-10">
        <Link href="/deposit" className="flex-1">
          <Button
            onClick={closeDialog}
            variant="bet_yes"
            size="medium"
            className="w-full"
          >
            <Typography.Text
              size={14}
              weight="semibold"
              className="!text-primary-a500"
            >
              Withdraw
            </Typography.Text>
          </Button>
        </Link>
        <Link href="/profile?tab=activity">
          <Button
            variant="ghost"
            size="medium"
            className="bg-opacity-85 bg-wht-a80/80 dark:bg-wht-a20/20"
          >
            <Svg src="/icons/history.svg" />
          </Button>
        </Link>
      </Flex>
      <div className="absolute bottom-1 -left-2 mix-blend-color-burn blur-sm z-0">
        <Image src="/icons/Flare.svg" alt="flare" width={147} height={108} />
      </div>
    </div>
  );
};

export const ActionUser: React.FC<MenuHeaderProps> = ({ setIsOpenMenu }) => {
  const swiperRef = useRef<any>(null);
  const handleNextSlide = () => {
    if (swiperRef.current) {
      swiperRef.current.swiper.slideNext();
    }
  };
  return (
    <div>
      <Swiper
        effect="cards"
        modules={[EffectCards]}
        direction="vertical"
        slidesPerView={1}
        ref={swiperRef}
        loop
        className="mySwiper swiper-header mt-6"
      >
        <SwiperSlide className="swiper-action">
          <Wallet
            handleNextSlide={handleNextSlide}
            setIsOpenMenu={setIsOpenMenu}
          />
        </SwiperSlide>
        <SwiperSlide className="swiper-action">
          <Portfolio
            handleNextSlide={handleNextSlide}
            setIsOpenMenu={setIsOpenMenu}
          />
        </SwiperSlide>
      </Swiper>
    </div>
  );
};

const MenuHeader = () => {
  const { isLoggedIn, profile } = useSelector(selectProfile);
  const [isOpenMenu, setIsOpenMenu] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const { onDisconnect } = useWallet();
  const router = useRouter();
  const closeDrawer = () => {
    setIsDrawerOpen(false);
  };
  return (
    <>
      <div className="hidden-mobile">
        <DropdownMenu open={isOpenMenu} onOpenChange={setIsOpenMenu}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="terriary"
              className="flex gap-x-2.5 pl-3 pr-1.5 h-9"
            >
              <Typography.Text
                size={14}
                className="text-white flex font-semibold"
              >
                $
                <FormatNumber
                  number={
                    handleBignumber.divideDecimal(
                      profile?.balance,
                      USDC_DECIMALS,
                    ) || 0
                  }
                />
              </Typography.Text>
              <CustomAvatar
                address={profile?.address}
                src={profile?.avatar}
                size="sm"
                isRounded
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[370px] px-2.5 py-3 bg-theme-d700 "
            align="end"
          >
            <ActionUser setIsOpenMenu={setIsOpenMenu} />
            <DropdownMenuGroup className="mt-1">
              {menuListLogin(onDisconnect).map((item) => (
                <DropdownMenuItem
                  key={item.slug}
                  onSelect={(event) => {
                    if (item.close === true) {
                      event.preventDefault();
                    }
                  }}
                >
                  <MenuItem item={item} />
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="hidden-PC">
        <Drawer direction="right" open={isDrawerOpen}>
          <DrawerTrigger asChild>
            <Button
              variant="ghost"
              className="size-11 p-0"
              aria-label="drawer_menu"
              onClick={() => setIsDrawerOpen(true)}
            >
              <Svg src="/icons/menu.svg" />
            </Button>
          </DrawerTrigger>
          <DrawerContent className="h-full w-full px-5 py-3 rounded-none">
            <DrawerHeader className="text-left p-0">
              <VisuallyHidden>
                <DrawerTitle>Menu</DrawerTitle>
              </VisuallyHidden>
              <DrawerClose className="flex justify-end" onClick={closeDrawer}>
                <Svg src="/icons/close.svg" />
              </DrawerClose>
            </DrawerHeader>
            <ScrollArea className="overflow-y-auto w-full">
              <Stack className="gap-y-3 mt-3">
                <Flex>
                  {navList.map((nav) => (
                    <button
                      key={nav.name}
                      onClick={() => {
                        closeDrawer();
                        router.push(nav.href);
                      }}
                      className="w-full"
                    >
                      <Stack className="basis-1/3 items-center bg-theme-d700 rounded-lg py-4">
                        <Svg src={nav.icon} />
                        <Typography.Text
                          size={13}
                          className="!text-primary-a500-subtle"
                          weight="semibold"
                        >
                          {nav.name}
                        </Typography.Text>
                      </Stack>
                    </button>
                  ))}
                </Flex>

                {isLoggedIn && (
                  <>
                    <ActionUser setIsOpenMenu={setIsDrawerOpen} />

                    <div>
                      <NotificationDrawer />

                      <DrawerClose className="w-full" onClick={closeDrawer}>
                        {menuListLogin(onDisconnect).map((item) => (
                          <MenuItem key={item.slug} item={item} />
                        ))}
                      </DrawerClose>
                    </div>
                  </>
                )}
              </Stack>
            </ScrollArea>
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
};

export default MenuHeader;
