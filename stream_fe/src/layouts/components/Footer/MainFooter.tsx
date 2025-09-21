'use client';

import {
  EnvelopeClosedIcon,
  GitHubLogoIcon,
  LinkedInLogoIcon,
} from '@radix-ui/react-icons';

import Container from '@/components/common/Container';
import Flex from '@/components/common/Flex';
import Stack from '@/components/common/Stack';
import Typography from '@/components/common/Typography';

import HomeLogo from '../HomeLogo';

export default function MainFooter() {
  return (
    <footer className="py-5 lg:py-10 bg-theme-d900 w-full relative">
      <Container size="sm">
        <Flex className="h-full justify-between items-start flex-wrap gap-8">
          <Stack>
            <HomeLogo />
            <Typography.Text size={13} className="text-text-sublest">
              Copyright © 2025 Stream. All rights reserved.
            </Typography.Text>
          </Stack>
          <Flex className="gap-x-20 items-start justify-start">
            <Stack className="items-start justify-start">
              <Typography.Text size={15} className="text-text-sublest">
                Follow us
              </Typography.Text>
              <Flex className="gap-1.5">
                <LinkedInLogoIcon className="text-white size-6" />
                <EnvelopeClosedIcon className="size-6 text-white" />
                <GitHubLogoIcon className="text-white size-6" />
              </Flex>
            </Stack>
          </Flex>
        </Flex>
      </Container>
      <div className="bg-[linear-gradient(0deg,rgba(151,252,228,0.1)_0%,rgba(18,28,38,0.04)_100%)] w-full h-full absolute top-0 left-0" />
    </footer>
  );
}
