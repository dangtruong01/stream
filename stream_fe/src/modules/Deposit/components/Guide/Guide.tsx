import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';

import CopyButton from '@/components/common/CopyButton/CopyButton';
import Flex from '@/components/common/Flex';
import Stack from '@/components/common/Stack';
import { StatusModal } from '@/components/common/StatusModal';
import Svg from '@/components/common/Svg';
import Typography from '@/components/common/Typography';
import { Separator } from '@/components/ui/separator';
import { selectProfile } from '@/store/profileSlice';

const Guide = () => {
  const [modalState, setModalState] = useState({
    isOpen: false,
    isLoading: false,
    isSuccess: false,
    isError: false,
    title: '',
    message: '',
  });
  const { profile } = useSelector(selectProfile);
  const steps = [
    {
      title: 'Step 1:',
      guide: 'Buy USDT on Coinbase, Binance or another exchange',
    },
    {
      title: 'Step 2:',
      guide: 'Send USDT to the address below and select Hype as the network.',
    },
  ];

  const requestToken = async (address: string) => {
    const response = await fetch(
      'https://faucet.sweepstakes.market/request-token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ address }),
      },
    );
    return response.json();
  };

  const { mutate: requestTokenMutate } = useMutation({
    mutationFn: () => requestToken(profile?.address || ''),
    onSuccess: (data: { message: string; status: string }) => {
      if (data.status === 'success') {
        setModalState({
          isOpen: true,
          isLoading: false,
          isSuccess: true,
          isError: false,
          title: 'Token Request Successful',
          message: 'Token minted successfully',
        });
      } else {
        setModalState({
          isOpen: true,
          isLoading: false,
          isSuccess: false,
          isError: true,
          title: 'Token Request Failed',
          message: data.message,
        });
      }
    },
    onError: () => {
      setModalState({
        isOpen: true,
        isLoading: false,
        isSuccess: false,
        isError: true,
        title: 'Token Request Failed',
        message: 'Address has enough balance',
      });
    },
  });

  return (
    <Stack className="p-5 gap-y-6">
      <Stack>
        <Flex className="p-3 bg-b-5 dark:bg-bagde-infor rounded-lg items-start">
          <Svg src="/icons/info.svg" />
          <Typography.Text className="text-text-support-blue" size={15}>
            The site is currently on Hype Testnet and using minted tokens to
            represent USDT (Hype) tokens for app usage. To request tokens for
            your portfolio,
            <span
              className="font-bold cursor-pointer"
              onClick={() => {
                requestTokenMutate();
                setModalState({
                  isOpen: true,
                  isLoading: true,
                  isSuccess: false,
                  isError: false,
                  title: 'Token Requesting...',
                  message: 'Please wait while we process your request',
                });
              }}
            >
              {' '}
              click here
            </span>
          </Typography.Text>
        </Flex>
        <Flex className="flex-wrap">
          <Typography.Heading size={28} weight="semibold">
            Deposit USDT (Hype)
          </Typography.Heading>
          <Svg src="/icons/LeadingSlot.svg" />
          <Typography.Heading size={28} weight="semibold">
            to Your Wallet
          </Typography.Heading>
        </Flex>
        <Typography.Text size={14} className="text-text-a100">
          Send USDT (on Sui) to the address below from an exchange or wallet and
          receive the equivalent value (minus 0.3% of deposit fees) in your
          Sweepstake wallet in ~3 minutes.
        </Typography.Text>
      </Stack>
      <Flex className="gap-x-5">
        {steps.map((step) => (
          <div key={step.title}>
            <Typography.Text
              size={15}
              className="text-alert-success-main"
              weight="bold"
            >
              {step.title}
            </Typography.Text>
            <Typography.Text size={15} className="text-text mt-1.5">
              {step.guide}
            </Typography.Text>
          </div>
        ))}
      </Flex>
      <CopyButton
        address={profile?.address}
        className="h-12 items-center px-3 bg-theme-d700border border-border-d600 rounded-lg"
      />
      <Separator />
      <StatusModal
        open={modalState.isOpen}
        onOpenChange={(open) =>
          setModalState((prev) => ({ ...prev, isOpen: open }))
        }
        isLoading={modalState.isLoading}
        isSuccess={modalState.isSuccess}
        isError={modalState.isError}
        title={modalState.title}
        message={modalState.message}
      />
    </Stack>
  );
};

export default Guide;
