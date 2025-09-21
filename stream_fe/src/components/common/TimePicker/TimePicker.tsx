import './index.scss';

import { Clock } from 'lucide-react';
import React, { forwardRef } from 'react';
import DatePicker from 'react-datepicker';

import Typography from '@/components/common/Typography';

import { Input } from '../../ui/input';

interface ITimePickerProps {
  value?: Date;
  onChange?: (date: Date) => void;
}

const TimePicker = forwardRef<HTMLInputElement, ITimePickerProps>(
  ({ value, onChange }, ref) => {
    const [date, setDate] = React.useState<Date>(new Date());

    React.useEffect(() => {
      if (value) {
        setDate(value);
      }
    }, [value]);

    const handleSelect = (selectedDate: Date | null) => {
      const newDate = selectedDate ?? new Date();
      setDate(newDate);
      if (onChange) {
        onChange(newDate);
      }
    };

    return (
      <div className="customTimePicker_wrapper relative w-full">
        <DatePicker
          selected={date}
          showTimeSelectOnly
          showTimeSelect
          showPopperArrow={false}
          showIcon
          icon={
            <Clock
              size={12}
              className="text-text-a100 top-[50%] translate-y-[-50%] size-3"
            />
          }
          onChange={handleSelect}
          timeIntervals={30}
          timeCaption="Time (EST)"
          timeFormat="HH:mm"
          dateFormat="HH:mm"
          customInput={
            <Input
              ref={ref}
              className="customTimePicker_input pr-10"
              type="time"
              pattern="[0-9]{2}:[0-9]{2}"
            />
          }
          popperPlacement="bottom-end"
          popperClassName="customTimePicker_popper"
          wrapperClassName="customTimePicker"
          minDate={new Date()}
          className="bg-theme-d800"
        />
        <Typography.Text
          size={15}
          className="text-text-sublest absolute top-[28px] right-4 -translate-y-1/2"
        >
          EST
        </Typography.Text>
      </div>
    );
  },
);
TimePicker.displayName = 'TimePicker';
export default TimePicker;
