/* eslint-disable jsx-a11y/label-has-associated-control */

'use client';

import { Camera, Cast, Plus } from 'lucide-react';
import { useRouter } from 'next-nprogress-bar';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLivestreamStore } from '@/store/livestreamStore';

import {
  cameraOptions,
  categoryOptions,
  microphoneOptions,
  screenOptions,
  timeOptions,
} from '../contants';
import type { LivestreamFormData } from '../schema';
import { StreamOptionCard } from './SetupDevice';

const CreateLiveFrom = () => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useFormContext<LivestreamFormData>();
  const { addLivestream } = useLivestreamStore();
  const { fields, append, remove } = useFieldArray({
    name: 'externalLinks',
  });
  const router = useRouter();
  const streamOption = useWatch({ name: 'streamOption' });

  const onSubmit = (data: LivestreamFormData) => {
    addLivestream(data);
    toast.success('Stream started successfully!');
  };

  const addExternalLink = () => {
    append({ title: '', url: '' });
  };

  const removeExternalLink = (index: number) => {
    remove(index);
  };

  return (
    <div className="text-white bg-theme-d900 p-4">
      <h1 className="text-14 font-semibold mb-2">Livestream Setup</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Stream Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StreamOptionCard
            value="shareScreen"
            label="Share screen"
            optionLabel="Option 1"
            icon={<Cast size={20} />}
            selectedValue={streamOption}
            setValue={setValue}
            selects={[
              {
                name: 'screenWindow',
                placeholder: 'Select Screen',
                options: screenOptions,
              },
            ]}
          />

          <StreamOptionCard
            value="camera"
            label="Camera"
            optionLabel="Option 2"
            icon={<Camera size={20} />}
            selectedValue={streamOption}
            setValue={setValue}
            selects={[
              {
                name: 'microphone',
                placeholder: 'Select Microphone',
                options: microphoneOptions,
              },
              {
                name: 'camera',
                placeholder: 'Select Camera',
                options: cameraOptions,
              },
            ]}
          />
        </div>

        {/* Stream Title */}
        <div>
          <label
            htmlFor="streamTitle"
            className="block text-sm font-medium mb-2"
          >
            Stream Title <span className="text-red-500">*</span>
          </label>
          <Input
            id="streamTitle"
            type="text"
            {...register('streamTitle', {
              required: 'Stream title is required',
            })}
            placeholder="Enter stream title"
            className={`w-full h-10 text-[13px] ${
              errors.streamTitle
                ? 'border-red-500'
                : 'border-gray-600 focus:border-primary-a500'
            }`}
          />
          {errors.streamTitle && (
            <p className="text-red-400 text-sm mt-1">
              {errors.streamTitle.message}
            </p>
          )}
        </div>

        {/* Stream Time */}
        <div>
          <label
            id="streamTimeLabel"
            className="block text-sm font-medium mb-2"
          >
            Stream Time <span className="text-red-500">*</span>
          </label>
          <Select
            aria-labelledby="streamTimeLabel"
            onValueChange={(val) =>
              setValue('streamTime', val, { shouldValidate: true })
            }
          >
            <SelectTrigger className="w-full bg-theme-d800 text-text-a200 text-[13px]">
              <SelectValue placeholder="Select stream time" />
            </SelectTrigger>
            <SelectContent>
              {timeOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.streamTime && (
            <p className="text-red-400 text-sm mt-1">
              {errors.streamTime.message}
            </p>
          )}
        </div>

        {/* Category */}
        <div>
          <label id="categoryLabel" className="block text-sm font-medium mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <Select
            aria-labelledby="categoryLabel"
            onValueChange={(val) =>
              setValue('category', val, { shouldValidate: true })
            }
          >
            <SelectTrigger className="w-full bg-theme-d800 text-text-a200 text-[13px]">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && (
            <p className="text-red-400 text-sm mt-1">
              {errors.category.message}
            </p>
          )}
        </div>

        {/* Rule */}
        <div>
          <label htmlFor="rule" className="block text-sm font-medium mb-2">
            Rule (Optional)
          </label>
          <textarea
            id="rule"
            {...register('rule')}
            placeholder="Input rule"
            rows={4}
            className="w-full bg-theme-d800 text-text-a200 text-[13px] p-1 rounded-lg border border-border-d600 pl-3"
          />
        </div>

        {/* About */}
        <div>
          <label htmlFor="about" className="block text-sm font-medium mb-2">
            About (Optional)
          </label>
          <textarea
            id="about"
            {...register('about')}
            placeholder="Input information"
            rows={4}
            className="w-full bg-theme-d800 text-text-a200 text-[13px] p-1 rounded-lg border border-border-d600 pl-3"
          />
        </div>

        {/* External Links */}
        <div>
          <label
            id="externalLinksLabel"
            className="block text-sm font-medium mb-4"
          >
            External links (Optional)
          </label>
          <div id="externalLinks" className="bg-gray-800 rounded-lg p-3">
            {fields.length > 0 && (
              <div className="space-y-2 mb-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="relative">
                    <div className="text-sm text-gray-400 mb-3">
                      Source Link
                    </div>
                    <div className="space-y-3">
                      <Input
                        id={`externalLinks.${index}.title`}
                        type="text"
                        {...register(`externalLinks.${index}.title` as const)}
                        placeholder="Link title"
                        className={`w-full h-10 ${
                          errors.externalLinks?.[index]?.title
                            ? 'border-red-500'
                            : 'border-gray-600 focus:border-primary-a500'
                        }`}
                      />
                      {errors.externalLinks?.[index]?.title && (
                        <p className="text-red-400 text-xs">
                          {errors.externalLinks[index]?.title?.message}
                        </p>
                      )}
                      <div className="text-xs text-gray-500 mb-1">
                        Short Link
                      </div>
                      <Input
                        id={`externalLinks.${index}.url`}
                        type="url"
                        {...register(`externalLinks.${index}.url` as const)}
                        placeholder="Link URL"
                        className={`w-full h-10 ${
                          errors.externalLinks?.[index]?.url
                            ? 'border-red-500'
                            : 'border-gray-600 focus:border-primary-a500'
                        }`}
                      />
                      {errors.externalLinks?.[index]?.url && (
                        <p className="text-red-400 text-xs">
                          {errors.externalLinks[index]?.url?.message}
                        </p>
                      )}
                    </div>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExternalLink(index)}
                        className="absolute top-0 right-0 text-red-400 hover:text-red-300 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={addExternalLink}
              className="flex items-center text-cyan-400 hover:text-cyan-300 text-sm font-medium"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Link
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <Button
            type="submit"
            variant="stroke_green"
            disabled={!isValid}
            onClick={() => {
              router.push('/livestream/1');
            }}
            className={`w-full font-medium py-4 px-6 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
              isValid
                ? 'bg-cyan-600 hover:bg-cyan-700 text-white focus:ring-primary-a500 cursor-pointer'
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            Go Live
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateLiveFrom;
