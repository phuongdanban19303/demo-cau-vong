import {
  Ear,
  HeartPulse,
  MessageCircleHeart,
  Repeat,
  Utensils,
  type LucideIcon,
} from 'lucide-react';

export type CategoryIconName =
  'communication' | 'repetitive' | 'sensory' | 'feeding-gi' | 'emotion-sleep';

const ICON_MAP: Record<CategoryIconName, LucideIcon> = {
  communication: MessageCircleHeart,
  repetitive: Repeat,
  sensory: Ear,
  'feeding-gi': Utensils,
  'emotion-sleep': HeartPulse,
};

export interface CategoryIconProps {
  name: CategoryIconName;
  size?: number;
  className?: string;
}

export function CategoryIcon({ name, size = 20, className }: CategoryIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon size={size} className={className} aria-hidden="true" />;
}
