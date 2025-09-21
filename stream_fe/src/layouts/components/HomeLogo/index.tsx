import Image from 'next/image';
import Link from 'next/link';

interface IHomeLogoProps {
  className?: string;
  variant?: 'default' | 'squared';
}

export default function HomeLogo({ variant }: Readonly<IHomeLogoProps>) {
  return (
    <Link href="/">
      {(!variant || variant === 'default') && (
        <div className="relative h-7 aspect-[167/40]">
          <Image src="/logos/logo.svg" alt="logo" fill />
        </div>
      )}
      {variant === 'squared' && (
        <div className="all-center gap-x-2.5">
          <div className="relative w-10 aspect-square">
            <Image
              src="/logos/logo.svg"
              alt="logo"
              fill
              sizes="40px"
              priority
            />
          </div>
        </div>
      )}
    </Link>
  );
}
