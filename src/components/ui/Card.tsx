import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
}

export function Card({ selected = false, className, ...props }: CardProps) {
  return <div className={cn('ui-card', selected && 'ui-card--selected', className)} {...props} />;
}
