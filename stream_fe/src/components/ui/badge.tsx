import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-md px-1.5 py-1 text-xs transition-colors gap-x-1 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-border-d600 text-text-a50',
        saved: 'bg-[#97FCE4] bg-opacity-15 text-text-a50',
        yellow: 'bg-[#fbbd43] bg-opacity-15 text-accents-yellow',
        green: 'bg-[#24905b] bg-opacity-20 text-alert-success-main',
        red: 'bg-[#ff6262] bg-opacity-30 text-alert-error-main',
        pink: 'bg-[#ff8ce0] bg-opacity-15 text-accents-pink',
        blue: 'bg-[#61a5ff] bg-opacity-15 text-accents-blue',
        violet: 'bg-[#a857ff] bg-opacity-15 text-accents-violet',
        peach: 'bg-[#ff6262] bg-opacity-35 text-accents-peach',
        neon: 'bg-[#00edff] bg-opacity-15 text-accents-neon',
        bet_yes:
          'border-transparent bg-btn-betYes text-text-support-match hover:bg-secondary/80',
        bet_no: 'border-transparent bg-btn-betNo text-text-support-blue ',
        outline: 'text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
