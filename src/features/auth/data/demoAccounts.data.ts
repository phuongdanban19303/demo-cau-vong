import type { DemoAccountProfile } from '../types/auth.types';

export const DEMO_ACCOUNTS: readonly DemoAccountProfile[] = [
  {
    id: 'demo-parent-a',
    label: 'Tài khoản Demo A',
    shortLabel: 'Demo A',
    description: 'Hồ sơ gia đình độc lập A, chỉ lưu trên trình duyệt này.',
  },
  {
    id: 'demo-parent-b',
    label: 'Tài khoản Demo B',
    shortLabel: 'Demo B',
    description: 'Hồ sơ gia đình độc lập B, chỉ lưu trên trình duyệt này.',
  },
];
