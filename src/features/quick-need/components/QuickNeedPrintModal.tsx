import { Printer } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { QUICK_NEED_CARDS } from '../data/quickNeed.data';
import { QuickNeedIllustration } from './QuickNeedIllustration';

export interface QuickNeedPrintModalProps {
  open: boolean;
  onClose: () => void;
}

export function QuickNeedPrintModal({ open, onClose }: QuickNeedPrintModalProps) {
  return (
    <Modal isOpen={open} title="Bản in bộ thẻ Con cần…" onClose={onClose}>
      <div className="print-sheet-header no-print">
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Cắt rời từng thẻ và đặt ở bàn học hoặc góc yên tĩnh để con chạm hoặc đưa thẻ khi không
          dùng thiết bị.
        </p>
        <Button onClick={() => window.print()}>
          <Printer size={15} aria-hidden="true" />
          In bộ thẻ
        </Button>
      </div>

      <div className="quick-need-print-grid print-sheet-area">
        {QUICK_NEED_CARDS.map((card) => (
          <div
            key={card.id}
            className="quick-need-print-card"
            style={{ borderColor: card.accentColor, background: card.softBg }}
          >
            <QuickNeedIllustration cardId={card.id} size={74} />
            <strong style={{ fontSize: '1.15rem', color: card.accentColor }}>{card.label}</strong>
            <span style={{ fontSize: '0.82rem', color: '#334155', textAlign: 'center' }}>
              {card.shortCue}
            </span>
          </div>
        ))}
      </div>
    </Modal>
  );
}
