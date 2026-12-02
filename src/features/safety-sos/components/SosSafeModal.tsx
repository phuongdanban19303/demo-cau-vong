import { useState } from 'react';
import { CheckCircle2, HeartHandshake, PhoneCall, ShieldAlert } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { SOS_EMERGENCY_GUIDANCE, SOS_SAFE_STEPS } from '../data/sos.data';
import type { SosSafeModalProps } from '../types/sos.types';

/**
 * Shared SOS crisis support modal without auto-play audio or motion effects.
 * Displays safety-first steps, up to one family-selected custom note, emergency help,
 * and invites ABC logging only after the caregiver confirms "Con đã an toàn".
 */
export function SosSafeModal({ open, customNote, onClose, onOpenAbcLog }: SosSafeModalProps) {
  const [confirmedSafe, setConfirmedSafe] = useState(false);

  const handleClose = () => {
    setConfirmedSafe(false);
    onClose();
  };

  return (
    <Modal isOpen={open} title="Hỗ trợ an toàn SOS" onClose={handleClose}>
      {!confirmedSafe ? (
        <div className="sos-modal-body">
          <ol className="sos-steps-list" aria-label="Các bước giữ an toàn">
            {SOS_SAFE_STEPS.map((step) => (
              <li key={step.id} className="sos-step-item">
                <strong>{step.title}</strong>
                <span>{step.action}</span>
              </li>
            ))}
          </ol>

          {customNote && customNote.trim().length > 0 ? (
            <div className="sos-custom-note" role="note" aria-label="Lưu ý riêng của con">
              <HeartHandshake size={17} color="#0369a1" aria-hidden="true" />
              <div>
                <strong>Lưu ý riêng cho con</strong>
                <p>{customNote.trim()}</p>
              </div>
            </div>
          ) : null}

          <div className="sos-emergency-box" role="alert">
            <PhoneCall size={18} color="#b91c1c" aria-hidden="true" />
            <div>
              <strong>{SOS_EMERGENCY_GUIDANCE.title}</strong>
              <p>{SOS_EMERGENCY_GUIDANCE.detail}</p>
              <p className="sos-emergency-phone">{SOS_EMERGENCY_GUIDANCE.phoneHint}</p>
            </div>
          </div>

          <div className="sos-modal-actions">
            <Button onClick={() => setConfirmedSafe(true)}>
              <CheckCircle2 size={16} aria-hidden="true" />
              Con đã an toàn
            </Button>
            <Button variant="secondary" onClick={handleClose}>
              Đóng
            </Button>
          </div>
        </div>
      ) : (
        <div className="sos-modal-body">
          <div className="sos-safe-confirmed-box">
            <ShieldAlert size={20} color="#047857" aria-hidden="true" />
            <div>
              <strong>Con và gia đình đã an toàn.</strong>
              <p>
                {onOpenAbcLog
                  ? 'Bố mẹ có muốn ghi nhanh lại bối cảnh để theo dõi trong Nhật ký ABC không? (Có thể bỏ qua nếu lúc này gia đình muốn nghỉ ngơi.)'
                  : 'Khi con và gia đình đã ổn định, bố mẹ có thể nghỉ ngơi hoặc ghi nhanh dấu hiệu sau trong mục Hôm nay.'}
              </p>
            </div>
          </div>

          <div className="sos-modal-actions">
            {onOpenAbcLog ? (
              <Button
                onClick={() => {
                  setConfirmedSafe(false);
                  onClose();
                  onOpenAbcLog();
                }}
              >
                Ghi sự việc ABC
              </Button>
            ) : null}
            <Button variant="secondary" onClick={handleClose}>
              Bỏ qua
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
