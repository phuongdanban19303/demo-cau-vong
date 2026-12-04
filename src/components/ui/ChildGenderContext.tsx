import { createContext, useContext, type ReactNode } from 'react';
import type { ChildGender } from '@/types/care';

const ChildGenderContext = createContext<ChildGender | undefined>(undefined);

export interface ChildGenderProviderProps {
  gender?: ChildGender;
  children: ReactNode;
}

export function ChildGenderProvider({ gender, children }: ChildGenderProviderProps) {
  return <ChildGenderContext.Provider value={gender}>{children}</ChildGenderContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useChildGender(override?: ChildGender): ChildGender | undefined {
  const ctxGender = useContext(ChildGenderContext);
  return override ?? ctxGender;
}
