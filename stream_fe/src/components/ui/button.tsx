import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center w-fit justify-center whitespace-nowrap rounded-lg duration-500 text-sm font-semibold transition-all outline-none disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-btn-primary text-white hover:bg-btn-primary-hover active:bg-btn-primary-press',
        secondary:
          'bg-btn-secondary text-text-inverse hover:bg-btn-secondary-hover active:bg-btn-secondary-press',
        terriary: 'border-[1.5px] bg-border-d600 border-border-d600 text-white',
        ghost: 'bg-transparent text-text-a100 active:bg-btn-ghost-press',
        bet_yes:
          'bg-btn-betYes text-alert-success-main hover:bg-btn-betYes-press hover:shadow-button-yes-shadow hover:text-wht-a100 active:bg-btn-betYes-hover active:text-text-support-match bg-opacity-35',
        bet_yes_active:
          'bg-primary-a500 text-black shadow-button-yes-shadow active:bg-btn-betYes-hover active:text-text-support-match bg-opacity-35',
        bet_no:
          'bg-btn-betNo text-alert-error-main hover:bg-btn-betNo-hover hover:shadow-button-no-shadow  hover:text-white active:bg-btn-betNo-press active:text-text-support-blue',
        bet_no_active:
          'bg-btn-betNo-hover shadow-button-no-shadow text-white active:bg-btn-betNo-press active:text-text-support-blue',
        disable: 'bg-dyb-10 text-dyb-40 cursor-not-allowed',
        sub_btn: 'text-dyb-70 border border-dyb-20 hover:border-dyb-80',
        see_more:
          'text-btn-text hover:after:absolute hover:after:w-full hover:after:bg-btn-text hover:after:h-0.5 hover:after:bottom-0',
        see_more_red:
          'text-btn-text hover:after:absolute hover:after:w-full hover:after:bg-text-support-red hover:after:h-0.5 hover:after:bottom-0',
        beta: 'bg-[#97FCE4] text-[13px] text-theme-d800 hover:bg-primary-a500',
        stroke_green:
          'bg-btn-betYes text-alert-success-main border-[1.5px] border-solid border-[#97FCE4] border-opacity-15   hover:text-wht-a100 active:bg-btn-betYes-hover active:text-text-support-match bg-opacity-35',
      },
      size: {
        default: 'px-4 py-2',
        sm: 'h-12 px-4',
        medium: 'h-10 px-4',
        lg: 'h-11 px-4',
        full: 'h-full w-full',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
