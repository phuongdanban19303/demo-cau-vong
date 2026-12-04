import type { ChildGender } from '@/types/care';
import { cn } from '@/utils/cn';
import { useChildGender } from './ChildGenderContext';
import { resolveGenderMascotIcon } from './childGenderHelpers';
import { ZdogIcon3D } from './ZdogIcon3D';

export interface MascotAvatarProps {
  gender?: ChildGender;
  variant?: 'mascot' | 'hero';
  size?: number;
  interactive?: boolean;
  className?: string;
}

export function MascotAvatar({
  gender,
  variant = 'mascot',
  size = 44,
  interactive = false,
  className,
}: MascotAvatarProps) {
  const resolvedGender = useChildGender(gender);
  const iconName = resolveGenderMascotIcon(resolvedGender, variant);
  const testId =
    resolvedGender === 'boy'
      ? 'mascot-avatar-boy'
      : resolvedGender === 'girl'
        ? 'mascot-avatar-girl'
        : 'mascot-avatar-neutral';

  return (
    <span
      data-testid={testId}
      className={cn(
        'mascot-avatar-3d',
        resolvedGender === 'boy' && 'mascot-avatar-3d--boy',
        resolvedGender === 'girl' && 'mascot-avatar-3d--girl',
        className
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <ZdogIcon3D name={iconName} size={Math.round(size * 0.92)} interactive={interactive} />
    </span>
  );
}
