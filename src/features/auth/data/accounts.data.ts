import type { DemoAccount, RoleMeta, UserRole } from '../types/auth.types';

export const USER_ROLES: UserRole[] = ['parent', 'teacher', 'specialist'];

export const USER_ROLE_META: Record<UserRole, RoleMeta> = {
  parent: {
    id: 'parent',
    label: 'Phụ huynh',
    shortDescription: 'Đồng hành thực hành lịch tập hằng ngày & tích sao cho bé tại nhà.',
    workspaceContext: 'Chế độ Phụ huynh — Theo dõi lịch tập tại nhà cùng bé',
  },
  teacher: {
    id: 'teacher',
    label: 'Giáo viên',
    shortDescription: 'Đối chiếu học liệu chuyên biệt & theo dõi tiến độ hòa nhập trên lớp.',
    workspaceContext: 'Chế độ Giáo viên — Quản lý học liệu & mục tiêu hòa nhập',
  },
  specialist: {
    id: 'specialist',
    label: 'Chuyên gia',
    shortDescription: 'Quan sát biểu đồ xu hướng tiến bộ, hành vi & khuyến nghị lâm sàng.',
    workspaceContext: 'Chế độ Chuyên gia — Theo dõi xu hướng tiến bộ & hỗ trợ sàng lọc',
  },
};

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'demo-parent-1',
    fullName: 'Chị Minh Anh',
    role: 'parent',
    phone: '0901234567',
    email: 'phuhuynh@cauvong.vn',
    password: 'cauvong123',
    contextLabel: 'Bé Bông (3 tuổi)',
  },
  {
    id: 'demo-teacher-1',
    fullName: 'Cô Thu Hà',
    role: 'teacher',
    phone: '0912345678',
    email: 'giaovien@cauvong.vn',
    password: 'cauvong123',
    contextLabel: 'Lớp Cầu Vồng 1',
  },
  {
    id: 'demo-specialist-1',
    fullName: 'BS. Hoàng Nam',
    role: 'specialist',
    phone: '0923456789',
    email: 'chuyengia@cauvong.vn',
    password: 'cauvong123',
    contextLabel: 'Phòng khám Phát triển Nhi',
  },
];
