'use client';

import { Pencil1Icon } from '@radix-ui/react-icons';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SLIPPAGE } from '@/constants';
import { selectSettings, updateSlippage } from '@/store/settingsSlice';

const TransactionSettingsDialog = () => {
  const dispatch = useDispatch();
  const { slippage } = useSelector(selectSettings);

  const [slippageInput, setSlippageInput] = useState<string>(
    slippage.toString(),
  );
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setSlippageInput(slippage.toString());
  }, [slippage]);

  const SlippageOptions = [5, 10, 20];

  const handleSlippageChange = (value: number) => {
    const cappedValue = Math.min(value, 20); // Cap at 20
    setSlippageInput(cappedValue.toString());
    dispatch(updateSlippage(cappedValue));
  };

  const handleSlippageInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const inputValue = e.target.value;

    if (inputValue === '' || /^\d*\.?\d*$/.test(inputValue)) {
      setSlippageInput(inputValue);

      const numericValue = parseFloat(inputValue);
      if (!Number.isNaN(numericValue) && numericValue >= 0) {
        const cappedValue = Math.min(numericValue, 20);
        dispatch(updateSlippage(cappedValue));
      }
    }
  };

  const handleSlippageInputBlur = () => {
    const numericValue = parseFloat(slippageInput);

    if (Number.isNaN(numericValue) || numericValue > 20) {
      const correctedValue = 20;
      setSlippageInput(correctedValue.toString());
      dispatch(updateSlippage(correctedValue));
    } else if (numericValue === 0 || slippageInput === '') {
      const correctedValue = SLIPPAGE; // Correct 0 to default on blur
      setSlippageInput(correctedValue.toString());
      dispatch(updateSlippage(correctedValue));
    } else if (numericValue < 0) {
      const correctedValue = SLIPPAGE; // Correct negative values to default
      setSlippageInput(correctedValue.toString());
      dispatch(updateSlippage(correctedValue));
    } else {
      setSlippageInput(numericValue.toString());
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="terriary"
          className="gap-x-0.5 rounded-xl px-2 py-0.5 shadow-lg"
        >
          <p className="font-semibold">{slippage.toFixed(2)}%</p>
          <Pencil1Icon />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Transaction Configurations
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 p-4">
          {/* Slippage Tolerance Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label className="font-semibold text-text-a100">
                Slippage Tolerance
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center border border-border-d600 rounded-lg px-2 py-1.5 min-w-[100px]">
                <Input
                  type="number"
                  value={slippageInput}
                  onChange={handleSlippageInputChange}
                  onBlur={handleSlippageInputBlur}
                  className="border-0 p-0 h-auto font-semibold text-right bg-transparent rounded-none"
                  min="0"
                  max="20"
                  step="0.1"
                  placeholder="0.0"
                />
                <span className="ml-1 font-semibold text-text-a100">%</span>
              </div>

              <div className="flex gap-1">
                {SlippageOptions.map((option) => (
                  <Button
                    key={option}
                    variant={slippage === option ? 'primary' : 'terriary'}
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                    onClick={() => handleSlippageChange(option)}
                  >
                    {option}%
                  </Button>
                ))}
              </div>
            </div>

            {(parseFloat(slippageInput) === 0 ||
              parseFloat(slippageInput) > 20) && (
              <p className="text-xs text-yellow-600 dark:text-yellow-400">
                Your transaction may be frontrun
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TransactionSettingsDialog;
