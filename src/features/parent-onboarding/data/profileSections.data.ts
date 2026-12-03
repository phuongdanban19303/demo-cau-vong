import type { ParentStage, ProfileSection } from '@/types/parentJourney';

export interface ProfileSectionMeta {
  id: ProfileSection;
  stepNumber: number;
  title: string;
  shortDescription: string;
}

export const PROFILE_SECTIONS_META: ProfileSectionMeta[] = [
  {
    id: 'about',
    stepNumber: 1,
    title: 'Về gia đình và bé',
    shortDescription: 'Hành trình, tên gọi và năm sinh',
  },
  {
    id: 'concerns',
    stepNumber: 2,
    title: 'Điều đang quan tâm',
    shortDescription: 'Chọn chủ đề hoặc ghi nhận quan sát',
  },
  {
    id: 'capabilities',
    stepNumber: 3,
    title: 'Khả năng hiện tại',
    shortDescription: 'Giao tiếp, hình ảnh và mức đồng hành',
  },
  {
    id: 'goals',
    stepNumber: 4,
    title: 'Mục tiêu ưu tiên',
    shortDescription: 'Chọn 1–2 mục tiêu kỹ năng rõ ràng',
  },
];

export interface ParentStageOption {
  id: ParentStage;
  title: string;
  shortDescription: string;
  guidanceNote: string;
}

export const PARENT_STAGE_OPTIONS: ParentStageOption[] = [
  {
    id: 'exploring',
    title: 'Đang tìm hiểu biểu hiện',
    shortDescription: 'Muốn quan sát và học trước từng bước',
    guidanceNote:
      'Câu hỏi giúp bạn ghi nhận điều thường gặp ở nhà để lọc học liệu; đây không phải công cụ chẩn đoán.',
  },
  {
    id: 'assessed',
    title: 'Đã đưa con đi đánh giá',
    shortDescription: 'Có sẵn trao đổi từ chuyên gia để nhập nhanh',
    guidanceNote:
      'Bạn có thể nhập trực tiếp thông tin đã có và chỉ bổ sung phần còn thiếu, không cần làm lại từ đầu.',
  },
  {
    id: 'unsure',
    title: 'Chưa rõ bắt đầu từ đâu',
    shortDescription: 'Khám phá nhẹ nhàng và bổ sung dần sau',
    guidanceNote:
      'Bạn có thể lưu Chưa rõ hoặc xem học liệu trước rồi quay lại cập nhật bất kỳ lúc nào.',
  },
];
