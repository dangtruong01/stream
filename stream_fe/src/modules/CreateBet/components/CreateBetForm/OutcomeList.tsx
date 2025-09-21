'use client';

import { ImageUploader } from '@components/common/ImageUploader';
import Stack from '@components/common/Stack';
import Svg from '@components/common/Svg';
import Typography from '@components/common/Typography';
import { Button } from '@components/ui/button';
import { Input } from '@components/ui/input';
import { Label } from '@components/ui/label';
import { Switch } from '@components/ui/switch';
import { useMutation } from '@tanstack/react-query';
import React, { forwardRef } from 'react';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';

import { fileService } from '@/services/fileService';

import type { CreateBetSchemaType } from '../../schema';

interface IOutcomePanelProps {
  index: number;
}

const OutcomePanel = forwardRef<HTMLDivElement, IOutcomePanelProps>(
  ({ index }, ref) => {
    const {
      control,
      setValue,
      formState: { errors },
    } = useFormContext<CreateBetSchemaType>();
    const [showUploadImg, setShowUploadImg] = React.useState(false);
    const { mutate: updateFileMutate } = useMutation({
      mutationFn: (file: File) => fileService.uploadFile(file),
      onSuccess: (data) => {
        if (data) {
          setValue(`markets.${index}.image`, data, {
            shouldValidate: true,
          });
        }
      },
    });
    const handleSwitchChange = (checked: boolean) => {
      setShowUploadImg(checked);
      if (!checked) {
        setValue(`markets.${index}.image`, '');
      }
    };

    return (
      <div ref={ref}>
        <Stack className="border border-border-d600 rounded-md rounded-br-none rounded-bl-none p-4 gap-4 bg-bg-container relative z-[1]">
          <Stack className="gap-1">
            <Typography.Text size={13} className="text-text-a100">
              Outcome#{index + 1}
            </Typography.Text>
            <Controller
              name={`markets.${index}.name`}
              control={control}
              render={({ field }) => (
                <>
                  <Input {...field} placeholder="Input name outcome" />
                  {errors.markets?.[index]?.name?.message && (
                    <Typography.Text
                      size={12}
                      className="text-text-support-red"
                    >
                      {errors.markets[index].name.message}
                    </Typography.Text>
                  )}
                </>
              )}
            />
          </Stack>
          <Stack className="gap-1">
            <Typography.Text size={13} className="text-text-a100">
              Rule
            </Typography.Text>
            <Controller
              name={`markets.${index}.condition`}
              control={control}
              render={({ field }) => (
                <>
                  <Input {...field} placeholder="Input condition outcome" />
                  {errors.markets?.[index]?.condition?.message && (
                    <Typography.Text
                      size={12}
                      className="text-text-support-red"
                    >
                      {errors.markets[index].condition.message}
                    </Typography.Text>
                  )}
                </>
              )}
            />
          </Stack>

          <div className="flex items-center space-x-2">
            <Switch
              id={index.toString()}
              checked={showUploadImg}
              onCheckedChange={handleSwitchChange}
            />
            <Label
              htmlFor={index.toString()}
              className="text-13 text-text-a100"
            >
              With Image
            </Label>
          </div>

          <div className={`${showUploadImg ? 'block' : 'hidden'}`}>
            <Controller
              name={`markets.${index}.image`}
              control={control}
              render={({ field }) => (
                <ImageUploader
                  {...field}
                  desc="Image maximum 5MB"
                  onChange={(file) => {
                    if (file) {
                      field.onChange(file);
                      updateFileMutate(file);
                    } else {
                      field.onChange(null);
                    }
                  }}
                  customKey={`image-uploader-${index}`}
                />
              )}
            />
          </div>
        </Stack>
      </div>
    );
  },
);
OutcomePanel.displayName = 'OutcomePanel';
const OutcomeList = () => {
  const { control, getValues, setError, clearErrors } =
    useFormContext<CreateBetSchemaType>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'markets',
  });

  const handleAppend = () => {
    const markets = getValues('markets') || [];

    // Validate existing markets
    const allMarketsValid = markets.every(
      (market: { name: string; condition: string }, index: number) => {
        if (!market.name || market.name.trim() === '') {
          setError(`markets.${index}.name`, {
            type: 'manual',
            message: 'Outcome name is required',
          });
          return false;
        }
        if (!market.condition || market.condition.trim() === '') {
          setError(`markets.${index}.condition`, {
            type: 'manual',
            message: 'Outcome condition is required',
          });
          return false;
        }
        return true;
      },
    );

    if (!allMarketsValid) {
      return;
    }
    clearErrors('markets');

    // If all conditions are met, append a new outcome
    append({ name: '', condition: '', image: '' });
  };

  return (
    <Stack className="gap-4">
      {fields.map((item, index) => (
        <div key={item.id} className="group">
          <Controller
            control={control}
            name={`markets.${index}.name`}
            render={({ field }) => <OutcomePanel index={index} {...field} />}
          />
          {index > 1 && (
            <Button
              variant="ghost"
              className="w-full border border-t-0 bg-r-5 hover:bg-r-10 border-border-d600 rounded-tr-none rounded-tl-none space-x-2 overflow-hidden transition-all -translate-y-[100%] group-hover:translate-y-0"
              onClick={() => remove(index)}
            >
              <Svg
                src="/icons/delete_outline.svg"
                className="text-text-support-red"
              />
              <Typography.Text size={13} className="text-text-support-red">
                Remove Outcome
              </Typography.Text>
            </Button>
          )}
        </div>
      ))}

      <Button
        variant="terriary"
        className="px-3 py-2 gap-x-1 mx-auto"
        onClick={handleAppend}
      >
        <Svg src="/icons/add.svg" className="size-4" />
        <Typography.Text size={13} className="text-text-a100">
          Add outcome
        </Typography.Text>
      </Button>
    </Stack>
  );
};

export default OutcomeList;
