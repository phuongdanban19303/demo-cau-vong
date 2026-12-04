import {
  Ear,
  HeartPulse,
  MessageCircleHeart,
  Repeat,
  ShieldAlert,
  Utensils,
  Volume2,
  type LucideIcon,
} from 'lucide-react';
import type { ChildGender } from '@/types/care';
import { useChildGender } from './ChildGenderContext';
import { GenderCategoryBadgeIcon } from './GenderParentIcons';

export type CategoryIconName =
  | 'communication'
  | 'repetitive'
  | 'sensory'
  | 'feeding-gi'
  | 'emotion-sleep'
  | 'loud-force'
  | 'self-injury';

const ICON_MAP: Record<CategoryIconName, LucideIcon> = {
  communication: MessageCircleHeart,
  repetitive: Repeat,
  sensory: Ear,
  'feeding-gi': Utensils,
  'emotion-sleep': HeartPulse,
  'loud-force': Volume2,
  'self-injury': ShieldAlert,
};

export interface CategoryIconProps {
  name: CategoryIconName;
  size?: number;
  className?: string;
  gender?: ChildGender;
}

export function CategoryIcon({ name, size = 20, className, gender }: CategoryIconProps) {
  const activeGender = useChildGender(gender);
  if (activeGender === 'boy' || activeGender === 'girl') {
    return (
      <GenderCategoryBadgeIcon
        name={name}
        gender={activeGender}
        size={Math.max(size, 15)}
        className={className}
      />
    );
  }
  const Icon = ICON_MAP[name];
  return <Icon size={size} className={className} aria-hidden="true" />;
}
