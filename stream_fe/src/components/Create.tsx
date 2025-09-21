'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';

import { Button } from './ui/button';

const Create = () => {
  const pathName = usePathname();
  const CREATE = [
    {
      href: '/create-bet',
      name: 'Create bet',
    },
    {
      href: '/create-live',
      name: 'Livestream',
    },
  ];
  return (
    <div className="flex gap-x-2">
      {CREATE.map((item) => {
        const isActive = item.href === pathName;
        return (
          <Link key={item.href} href={item.href}>
            <Button variant={isActive ? 'stroke_green' : 'terriary'}>
              {item.name}
            </Button>
          </Link>
        );
      })}
    </div>
  );
};

export default Create;
