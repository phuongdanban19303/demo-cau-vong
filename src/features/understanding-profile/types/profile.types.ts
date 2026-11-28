export type ProfileSectionKey =
  'strengths' | 'interests' | 'communication' | 'restSigns' | 'triggers' | 'helpful' | 'avoid';

export interface UnderstandingProfileItem {
  id: string;
  section: ProfileSectionKey;
  text: string;
  shareWithGrandparents: boolean;
  useInSos?: boolean;
}

export interface UnderstandingProfile {
  childNickname: string;
  items: UnderstandingProfileItem[];
  updatedAt: string;
}
