/* eslint-disable */
import { useAccount, useConnect, useSignMessage, useDisconnect } from 'wagmi';
import Image from 'next/image';
import { useDispatch } from 'react-redux';

import { ConnectionType } from '@/enums/ConnectionType';
import { AuthService } from '@/services/authService';
import { login } from '@/store/profileSlice';

import Flex from '../common/Flex';
import Stack from '../common/Stack';
import Typography from '../common/Typography';
import { useWallet } from '../connectWallet/useWallet';
import { Button } from '../ui/button';

const metamaskURL = 'https://metamask.io/download/';
const ADDRESS_MOCK =
  '0x461f5f02f78cececf3398dc3c93a534a44e421fa4af3e2e9d1400bdf226917e0';
const SimpleMetamaskConnect = () => {
  const { setWallet } = useWallet();
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { signMessage } = useSignMessage();
  const { disconnect } = useDisconnect();
  const dispatch = useDispatch();

  const metamaskConnectors = connectors.filter((connector) =>
    connector.name.toLowerCase().includes('metamask'),
  );

  const loginMetamask = async () => {
    if (address) {
      try {
        const nonce = await AuthService.getNonce(ADDRESS_MOCK);

        signMessage(
          {
            message: nonce,
          },
          {
            onSuccess: async () => {
              const accessToken =
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIwMTk4YTdjZi05MTAwLTczM2MtYTE3Ni04OWQwZWVlM2E3YTEiLCJpYXQiOjE3NTg0Mzc0MDMsImV4cCI6MTc1ODY5NjYwM30.ICYaE8tm8noT3dax-PRUhkIMCT2pJ-tNwAateY9faJ4';
              const refreshToken =
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIwMTk4YTdjZi05MTAwLTczM2MtYTE3Ni04OWQwZWVlM2E3YTEiLCJmaW5nZXJwcmludCI6IjQyZWEyMDc3LWU4YWEtNGJmMC04YzNiLTE3YWZjMGY4YmMwZiIsImlhdCI6MTc1ODQzNzQwMywiZXhwIjoxNzU5MDQyMjAzfQ.FRoU-2A6tCY5rdi26Hml4t67odnmiISmhe9tPOYHyHA';

              dispatch(login({ accessToken, refreshToken }));
              setWallet(ConnectionType.MetaMask);
            },
            onError: (error) => {
              console.error('Sign message error:', error);
            },
          },
        );
      } catch (error) {
        console.error('Login error:', error);
      }
    }
  };

  if (!metamaskConnectors || metamaskConnectors.length === 0) {
    return (
      <Button
        className="w-full !text-black"
        variant={'beta'}
        size="lg"
        onClick={() => {
          window.open(metamaskURL, '_blank');
        }}
      >
        <Flex>
          <Image
            src="/icons/metamask.svg"
            width={20}
            height={20}
            alt="MetaMask_Icon"
          />
          <Typography.Text className="!text-black" weight="semibold">
            Install MetaMask
          </Typography.Text>
        </Flex>
      </Button>
    );
  }

  if (isConnected && address) {
    return (
      <Stack className="gap-y-2">
        <Button
          className="w-full !text-black"
          variant={'beta'}
          size="lg"
          onClick={loginMetamask}
        >
          <Flex>
            <Image
              src="/icons/metamask.svg"
              width={20}
              height={20}
              alt="MetaMask_Icon"
            />
            <Typography.Text className="!text-black" weight="semibold">
              Sign Message to Login
            </Typography.Text>
          </Flex>
        </Button>

        <Button
          variant="bet_no"
          className="w-full"
          size="lg"
          onClick={() => disconnect()}
        >
          <Typography.Text weight="semibold">Disconnect</Typography.Text>
        </Button>
      </Stack>
    );
  }

  return (
    <Stack className="gap-y-2">
      {metamaskConnectors.map((connector) => (
        <div
          key={connector.uid}
          className="w-full"
          onClick={() => {
            connect(
              { connector },
              {
                onSuccess: async () => {
                  setTimeout(async () => {
                    await loginMetamask();
                  }, 500);
                },
                onError: (error) => {
                  console.error('Connect error:', error);
                },
              },
            );
          }}
        >
          <Button className="w-full " size="lg" variant={'stroke_green'}>
            <Flex>
              <Image
                src="/icons/metamask.svg"
                width={20}
                height={20}
                alt="MetaMask_Icon"
              />
              <Typography.Text className="text-white" weight="semibold">
                Connect with {connector.name}
              </Typography.Text>
            </Flex>
          </Button>
        </div>
      ))}
    </Stack>
  );
};

export default SimpleMetamaskConnect;
