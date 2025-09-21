'use client';

import 'react-datepicker/dist/react-datepicker.css';
import './index.scss';

import { format } from 'date-fns';
import { Clock } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { toEST } from '@/utils/toEST';

import { Calendar } from '../../ui/calendar';
import Typography from '../Typography';

interface DatePickerProps {
  defaultValue?: Date;
  value?: Date;
  onChange?: (date: Date | undefined) => void;
}
const CDatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  ({ value, onChange, defaultValue }, ref) => {
    const [date, setDate] = React.useState<Date | undefined>(
      defaultValue || undefined,
    );

    React.useEffect(() => {
      if (value) {
        setDate(value);
      }
    }, [value]);

    const handleSelect = (selectedDate: Date | undefined) => {
      if (
        selectedDate &&
        (!date || selectedDate.getTime() !== date.getTime())
      ) {
        const estDate = selectedDate;
        setDate(estDate);
        if (onChange) {
          onChange(estDate);
        }
      }
    };

    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            variant="ghost"
            className={cn(
              'w-full justify-start text-left font-normal rounded-md border-border-d600 bg-theme-d800 px-3 py-2 h-[3.375rem]',
              !date && 'text-muted-foreground',
            )}
          >
            <Clock size={16} className="text-text-a100 mr-2" />
            <Typography.Text size={15} className="text-text text-15">
              {date ? format(date, 'P') : <span>Pick a date</span>}
            </Typography.Text>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            className="bg-theme-d800"
            initialFocus
            disabled={{
              before: toEST(new Date()),
            }}
            defaultMonth={date}
          />
        </PopoverContent>
      </Popover>
    );
  },
);
CDatePicker.displayName = 'CDatePicker';

export default CDatePicker;
