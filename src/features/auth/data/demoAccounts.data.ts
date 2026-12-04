import type { DemoAccountProfile } from '../types/auth.types';

export const DEMO_ACCOUNTS: readonly DemoAccountProfile[] = [
  {
    id: 'demo-parent-a',
    label: 'Gia đình Bé Bông',
    shortLabel: 'Bé Bông',
    phone: '0912345678',
    password: '123456',
    parentName: 'Mẹ Minh Anh',
    parentEmail: 'minhanh@cauvong.demo',
    childName: 'Bé Bông',
    childGender: 'girl',
    childBirthDate: '2023-06-15',
    childAgeGroup: '2-4',
    description: 'Mẹ Minh Anh · Bé Bông (Bé gái · 2–4 tuổi) · Đã có lộ trình mẫu',
  },
  {
    id: 'demo-parent-b',
    label: 'Gia đình Bé An',
    shortLabel: 'Bé An',
    phone: '0987654321',
    password: '123456',
    parentName: 'Bố Hoàng Nam',
    parentEmail: 'hoangnam@cauvong.demo',
    childName: 'Bé An',
    childGender: 'boy',
    childBirthDate: '2021-09-10',
    childAgeGroup: '4-6',
    description: 'Bố Hoàng Nam · Bé An (Bé trai · 4–6 tuổi) · Chờ hoàn tất hồ sơ',
  },
];
