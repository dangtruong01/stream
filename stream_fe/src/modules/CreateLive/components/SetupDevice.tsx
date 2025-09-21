import type { FieldValues, Path, UseFormSetValue } from 'react-hook-form';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SelectField<T extends FieldValues> {
  name: Path<T>; // đảm bảo chỉ nhận đúng key từ form
  placeholder: string;
  options: string[];
}

interface StreamOptionCardProps<T extends FieldValues> {
  value: string;
  label: string;
  optionLabel: string;
  icon: React.ReactNode;
  selectedValue: string;
  setValue: UseFormSetValue<T>;
  selects: SelectField<T>[];
}

export function StreamOptionCard<T extends FieldValues>({
  value,
  label,
  optionLabel,
  icon,
  selectedValue,
  setValue,
  selects,
}: StreamOptionCardProps<T>) {
  const isActive = selectedValue === value;

  return (
    <div
      className={`relative border-[2px] rounded-xl p-4 cursor-pointer w-full bg-theme-d700 ${
        isActive ? 'border-primary-a500' : 'border-gray-600'
      }`}
      onClick={() =>
        setValue('streamOption' as Path<T>, value as any, {
          shouldValidate: true,
        })
      }
    >
      {/* Radio indicator */}
      <div className="absolute top-4 right-4">
        <div
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
            isActive ? 'border-primary-a500' : 'border-gray-400'
          }`}
        >
          {isActive && <div className="w-3 h-3 rounded-full bg-primary-a500" />}
        </div>
      </div>

      <div
        className={`text-sm mb-4 ${isActive ? 'text-white' : 'text-text-a100'}`}
      >
        {optionLabel}
      </div>
      <div className="flex items-center mb-1.5 flex-col ">
        <div className="text-white">{icon}</div>
        <span
          className={`text-15 mt-2 ${isActive ? 'text-white' : 'text-text-a100'}`}
        >
          {label}
        </span>
      </div>

      <div className="space-y-1 mt-4">
        {selects.map((s) => (
          <Select
            key={s.name}
            onValueChange={(val) =>
              setValue(s.name, val as any, { shouldValidate: true })
            }
          >
            <SelectTrigger className="w-full py-0.5 bg-border-d600 text-[12px]">
              <SelectValue placeholder={s.placeholder} />
            </SelectTrigger>
            <SelectContent className="">
              {s.options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
      </div>
    </div>
  );
}
