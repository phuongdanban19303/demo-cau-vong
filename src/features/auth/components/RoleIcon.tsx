import { GraduationCap, Stethoscope, Users, type LucideIcon } from 'lucide-react';
import type { UserRole } from '../types/auth.types';

const ROLE_ICON_MAP: Record<UserRole, LucideIcon> = {
  parent: Users,
  teacher: GraduationCap,
  specialist: Stethoscope,
};

export interface RoleIconProps {
  role: UserRole;
  size?: number;
  className?: string;
}

/**
 * Renders the sensory-safe icon associated with a user role.
 */
export function RoleIcon({ role, size = 14, className }: RoleIconProps) {
  const Icon = ROLE_ICON_MAP[role];
  return <Icon size={size} className={className} aria-hidden="true" />;
}
