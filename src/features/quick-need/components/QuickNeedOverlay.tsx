import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Volume2, VolumeX } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import { speakVietnamese, stopVietnameseSpeech, unlockSpeechAudio } from '@/utils/vietnameseSpeech';
import { sortQuickNeedCards } from '../data/quickNeed.data';
import type { QuickNeedCard, QuickNeedOverlayProps } from '../types/quickNeed.types';
import { QuickNeedIllustration } from './QuickNeedIllustration';

/**
 * One-tap child quick-communication overlay accessible from every screen in Child Mode
 * without stars or parent PIN. Supports optional voice and real pause/stop/quiet actions.
 */
export function QuickNeedOverlay({
  open,
  priorityIds,
  soundEnabled,
  inActivitySession = false,
  onClose,
  onPauseActivity,
  onStopActivity,
  onCalmSilence,
  onQuietChoice,
  onSelectNeed,
  onSoundChange,
}: QuickNeedOverlayProps) {
  const [selectedCard, setSelectedCard] = useState<QuickNeedCard | null>(null);
  const [quietOutcome, setQuietOutcome] = useState<'stay' | 'quiet-room' | null>(null);
  const { priorityCards, otherCards } = sortQuickNeedCards(priorityIds);

  const handleClose = () => {
    setSelectedCard(null);
    setQuietOutcome(null);
    onClose();
  };

  const handlePickCard = (card: QuickNeedCard) => {
    onSelectNeed?.(card.id);
    stopVietnameseSpeech(true);

    if (card.id === 'rest' && inActivitySession && onPauseActivity) {
      onPauseActivity();
      if (soundEnabled) {
        unlockSpeechAudio();
        speakVietnamese(card.shortCue, { enabled: true, rate: 0.9, volume: 0.75, protectMs: 350 });
      }
      handleClose();
      return;
    }

    if (card.id === 'stop' && inActivitySession && onStopActivity) {
      onStopActivity();
      if (soundEnabled) {
        unlockSpeechAudio();
        speakVietnamese(card.shortCue, { enabled: true, rate: 0.9, volume: 0.75, protectMs: 350 });
      }
      handleClose();
      return;
    }

    if (card.id === 'too-loud') {
      onCalmSilence?.();
    }

    if (soundEnabled && card.id !== 'too-loud') {
      unlockSpeechAudio();
      speakVietnamese(card.shortCue, { enabled: true, rate: 0.9, volume: 0.75, protectMs: 350 });
    }

    setQuietOutcome(null);
    setSelectedCard(card);
  };

  return (
    <Modal isOpen={open} title="Con cần…" onClose={handleClose}>
      {onSoundChange ? (
        <div
          className="quick-need-sound-note"
          style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}
        >
          <span>{soundEnabled ? 'Tiếng đọc thẻ đang bật' : 'Tiếng đọc thẻ đang tắt'}</span>
          <Button
            variant="secondary"
            onClick={() => {
              const enabled = !soundEnabled;
              stopVietnameseSpeech(true);
              if (enabled) {
                unlockSpeechAudio();
                const sample = selectedCard ?? priorityCards[0] ?? otherCards[0];
                if (sample) {
                  speakVietnamese(sample.shortCue, { enabled: true, rate: 0.9, volume: 0.75 });
                }
              }
              onSoundChange(enabled);
            }}
          >
            {soundEnabled ? (
              <VolumeX size={16} aria-hidden="true" />
            ) : (
              <Volume2 size={16} aria-hidden="true" />
            )}
            {soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          </Button>
        </div>
      ) : null}
      {!selectedCard ? (
        <div className="quick-need-modal">
          {!onSoundChange ? (
            <div className="quick-need-sound-note">
              <Badge tone="neutral">
                {soundEnabled ? (
                  <Volume2 size={14} aria-hidden="true" />
                ) : (
                  <VolumeX size={14} aria-hidden="true" />
                )}
                {soundEnabled ? 'Âm thanh đang bật' : 'Chế độ im lặng (tùy chọn âm thanh)'}
              </Badge>
            </div>
          ) : null}

          <div className="quick-need-section">
            <span className="quick-need-section__label">Ưu tiên của con</span>
            <div className="quick-need-grid">
              {priorityCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  aria-label={`Chọn thẻ: ${card.label}`}
                  className="quick-need-card quick-need-card--priority"
                  style={{ borderColor: card.accentColor, background: card.softBg }}
                  onClick={() => handlePickCard(card)}
                >
                  <QuickNeedIllustration cardId={card.id} size={62} />
                  <span className="quick-need-card__title">{card.label}</span>
                  <span className="quick-need-card__cue">{card.shortCue}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="quick-need-section">
            <span className="quick-need-section__label">Thẻ khác</span>
            <div className="quick-need-grid quick-need-grid--secondary">
              {otherCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  aria-label={`Chọn thẻ: ${card.label}`}
                  className="quick-need-card"
                  style={{ borderColor: card.accentColor, background: card.softBg }}
                  onClick={() => handlePickCard(card)}
                >
                  <QuickNeedIllustration cardId={card.id} size={52} />
                  <span className="quick-need-card__title">{card.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="quick-need-response" style={{ background: selectedCard.softBg }}>
          <QuickNeedIllustration cardId={selectedCard.id} size={82} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: selectedCard.accentColor }}>
            {selectedCard.label} — {selectedCard.shortCue}
          </h3>
          <p className="quick-need-response__guide">{selectedCard.adultGuide}</p>

          {selectedCard.id === 'too-loud' ? (
            <div className="quick-need-response__actions">
              <Button
                variant={quietOutcome === 'stay' ? 'primary' : 'secondary'}
                onClick={() => {
                  setQuietOutcome('stay');
                  onQuietChoice?.('stay');
                }}
              >
                <CheckCircle2 size={16} aria-hidden="true" />Ở lại chỗ này
              </Button>
              <Button
                variant={quietOutcome === 'quiet-room' ? 'primary' : 'secondary'}
                onClick={() => {
                  setQuietOutcome('quiet-room');
                  onQuietChoice?.('quiet-room');
                }}
              >
                Sang góc yên tĩnh
              </Button>
            </div>
          ) : null}

          {selectedCard.id === 'pain' ? (
            <div className="quick-need-pain-notice">
              Con có thể chỉ chỗ đau cho bố mẹ hoặc người lớn gần nhất nhé.
            </div>
          ) : null}

          {quietOutcome ? (
            <p className="quick-need-outcome-note">
              {quietOutcome === 'quiet-room'
                ? 'Mình sang góc yên tĩnh hoặc phòng bên nhé.'
                : 'Mình ở lại nơi yên tĩnh hiện tại nhé.'}
            </p>
          ) : null}

          <div className="quick-need-response__footer">
            {soundEnabled ? (
              <Button
                variant="secondary"
                onClick={() => {
                  unlockSpeechAudio();
                  speakVietnamese(selectedCard.shortCue, { enabled: true, rate: 0.9, volume: 0.8 });
                }}
              >
                <Volume2 size={15} aria-hidden="true" />
                Đọc lại
              </Button>
            ) : null}
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedCard(null);
                setQuietOutcome(null);
              }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Chọn lại thẻ khác
            </Button>
            <Button onClick={handleClose}>Quay lại tiếp tục</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
