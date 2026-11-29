export type QuickNeedCardId = 'rest' | 'stop' | 'help' | 'pain' | 'too-loud';

export interface NeedRequest {
  id: string;
  cardId: QuickNeedCardId;
  createdAt: string;
  context: string;
  supportedAt?: string;
  result?: string;
}

export interface QuickNeedCard {
  id: QuickNeedCardId;
  label: string;
  shortCue: string;
  adultGuide: string;
  accentColor: string;
  softBg: string;
}

export interface QuickNeedSettings {
  priorityIds: QuickNeedCardId[];
  soundEnabled: boolean;
}

export interface QuickNeedOverlayProps {
  open: boolean;
  priorityIds: QuickNeedCardId[];
  soundEnabled: boolean;
  inActivitySession?: boolean;
  onClose: () => void;
  onPauseActivity?: () => void;
  onStopActivity?: () => void;
  onCalmSilence?: () => void;
  onQuietChoice?: (choice: 'stay' | 'quiet-room') => void;
  onSelectNeed?: (id: QuickNeedCardId) => void;
  onSoundChange?: (enabled: boolean) => void;
}
