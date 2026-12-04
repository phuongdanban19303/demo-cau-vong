import type { ChildGender } from '@/types/care';
import type { ZdogIconName } from './ZdogIcon3D';

export function getChildGenderLabel(gender: ChildGender | undefined | null): string | null {
  if (gender === 'boy') {
    return 'Bé trai';
  }
  if (gender === 'girl') {
    return 'Bé gái';
  }
  return null;
}

export function resolveGenderMascotIcon(
  gender: ChildGender | undefined,
  variant: 'mascot' | 'hero' = 'mascot'
): ZdogIconName {
  if (gender === 'boy') {
    return variant === 'hero' ? 'boy-superhero' : 'boy-robot-cat';
  }
  if (gender === 'girl') {
    return variant === 'hero' ? 'girl-princess' : 'girl-elsa';
  }
  return 'rainbow-mascot';
}
