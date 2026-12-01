export interface SosStepItem {
  id: string;
  title: string;
  action: string;
}

export interface SosSafeModalProps {
  open: boolean;
  customNote?: string | null;
  onClose: () => void;
  onOpenAbcLog?: () => void;
}
