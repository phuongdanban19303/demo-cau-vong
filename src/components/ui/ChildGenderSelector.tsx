import type { ChildGender } from '@/types/care';
import { cn } from '@/utils/cn';
import { ZdogIcon3D } from './ZdogIcon3D';

export interface ChildGenderSelectorProps {
  value?: ChildGender;
  onChange: (gender: ChildGender) => void;
  compact?: boolean;
  className?: string;
}

const GENDER_OPTIONS: ReadonlyArray<{
  value: ChildGender;
  label: string;
  icon: 'boy-robot-cat' | 'girl-elsa';
}> = [
  {
    value: 'boy',
    label: 'Bé trai',
    icon: 'boy-robot-cat',
  },
  {
    value: 'girl',
    label: 'Bé gái',
    icon: 'girl-elsa',
  },
];

export function ChildGenderSelector({
  value,
  onChange,
  compact = false,
  className,
}: ChildGenderSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Chọn giới tính của bé"
      className={cn(
        'child-gender-selector',
        compact && 'child-gender-selector--compact',
        className
      )}
    >
      {GENDER_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            className={cn(
              'child-gender-option',
              `child-gender-option--${option.value}`,
              isSelected && 'is-selected'
            )}
            onClick={() => onChange(option.value)}
          >
            <span className="child-gender-option__icon" aria-hidden="true">
              <ZdogIcon3D name={option.icon} size={compact ? 32 : 36} animated={isSelected} />
            </span>
            <span className="child-gender-option__copy">
              <strong>{option.label}</strong>
            </span>
          </button>
        );
      })}
    </div>
  );
}
