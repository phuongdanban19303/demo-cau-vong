import type {
  ProfileSectionKey,
  UnderstandingProfile,
  UnderstandingProfileItem,
} from '../types/profile.types';

export const PROFILE_SECTIONS: Array<{
  key: ProfileSectionKey;
  label: string;
  placeholder: string;
}> = [
  {
    key: 'strengths',
    label: 'Điểm mạnh',
    placeholder: 'Ví dụ: Con nhớ đường và ghép hình theo mẫu rất nhanh',
  },
  {
    key: 'interests',
    label: 'Sở thích',
    placeholder: 'Ví dụ: Con thích xếp xe ô tô và chơi thổi bong bóng',
  },
  {
    key: 'communication',
    label: 'Cách con giao tiếp hoặc từ chối',
    placeholder: 'Ví dụ: Con dùng thẻ hình hoặc quay đi khi không muốn',
  },
  {
    key: 'restSigns',
    label: 'Dấu hiệu con cần nghỉ',
    placeholder: 'Ví dụ: Con lấy tay bịt tai hoặc nheo mắt khi mệt',
  },
  {
    key: 'triggers',
    label: 'Yếu tố dễ gây khó chịu',
    placeholder: 'Ví dụ: Tiếng máy hút bụi, máy sấy tóc bật đột ngột',
  },
  {
    key: 'helpful',
    label: 'Điều từng giúp',
    placeholder: 'Ví dụ: Báo trước bằng hình và cho con chọn sang phòng yên tĩnh',
  },
  {
    key: 'avoid',
    label: 'Điều người lớn nên tránh',
    placeholder: 'Ví dụ: Không nói to dồn dập hoặc kéo tay bất ngờ',
  },
];

const legacyExamples: UnderstandingProfileItem[] = [
  {
    id: 'prof-strength-1',
    section: 'strengths',
    text: 'Con quan sát hình ảnh nhanh và thích hoàn thành từng bước rõ ràng.',
    shareWithGrandparents: true,
  },
  {
    id: 'prof-rest-1',
    section: 'restSigns',
    text: 'Khi bịt tai, con thường thích người lớn lùi lại và tắt bớt âm thanh.',
    shareWithGrandparents: true,
    useInSos: true,
  },
];

export function removeUntouchedProfileExamples(
  profile: UnderstandingProfile
): UnderstandingProfile {
  const items = profile.items.filter(
    (item) =>
      !legacyExamples.some(
        (example) =>
          item.id === example.id &&
          item.section === example.section &&
          item.text === example.text &&
          item.shareWithGrandparents === example.shareWithGrandparents &&
          item.useInSos === example.useInSos
      )
  );
  return items.length === profile.items.length ? profile : { ...profile, items };
}

export function createDefaultUnderstandingProfile(): UnderstandingProfile {
  return {
    childNickname: '',
    items: [],
    updatedAt: new Date().toISOString(),
  };
}

export function getActiveSosCustomNote(profile: UnderstandingProfile): string | null {
  const marked = profile.items.find((item) => item.useInSos && item.text.trim().length > 0);
  return marked ? marked.text.trim() : null;
}
