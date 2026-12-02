import { CheckCircle2, Clock, HandHeart, NotebookPen } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { QUICK_NEED_CARDS } from '../data/quickNeed.data';
import type { NeedRequest } from '../types/quickNeed.types';
import { QuickNeedIllustration } from './QuickNeedIllustration';

export interface NeedRequestsSectionProps {
  requests: NeedRequest[];
  onSupport: (id: string, result: string) => void;
  onOpenAbc?: (request: NeedRequest) => void;
  onDraftResult: (id: string, result: string) => void;
}

function formatShortTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    });
  } catch {
    return '';
  }
}

function PendingRequestCard({
  request,
  onSupport,
  onOpenAbc,
  onDraftResult,
}: { request: NeedRequest } & Omit<NeedRequestsSectionProps, 'requests'>) {
  const result = request.result ?? '';
  const card = QUICK_NEED_CARDS.find((item) => item.id === request.cardId);

  return (
    <article
      className="need-request-item"
      style={card ? { borderLeftColor: card.accentColor } : undefined}
    >
      <div className="need-request-item__head">
        <div className="need-request-item__card-tag">
          <span
            className="need-request-item__icon-wrap"
            style={{ background: card?.softBg ?? '#f1f5f9' }}
          >
            <QuickNeedIllustration cardId={request.cardId} size={28} />
          </span>
          <div>
            <strong
              className="need-request-item__title"
              style={{ color: card?.accentColor ?? 'var(--text-primary)' }}
            >
              {card?.label}
            </strong>
            <div className="need-request-item__context">{request.context}</div>
          </div>
        </div>

        <time dateTime={request.createdAt} className="activity-log-item__time">
          <Clock size={12} aria-hidden="true" />
          {formatShortTime(request.createdAt)}
        </time>
      </div>

      <div className="need-request-item__form">
        <label className="activity-log-field">
          <span className="activity-log-field__label">Kết quả hỗ trợ</span>
          <textarea
            rows={2}
            className="activity-note-input"
            value={result}
            onChange={(event) => onDraftResult(request.id, event.target.value)}
            placeholder="Ghi ngắn điều đã giúp con ổn định (tùy chọn)"
          />
        </label>
        <div className="need-request-item__actions">
          <Button onClick={() => onSupport(request.id, result.trim())}>
            <CheckCircle2 size={15} aria-hidden="true" />
            Đã hỗ trợ con
          </Button>
          {onOpenAbc ? (
            <Button variant="secondary" onClick={() => onOpenAbc(request)}>
              <NotebookPen size={15} aria-hidden="true" />
              Mở nhật ký ABC
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function SupportedRequestRow({
  request,
  onOpenAbc,
}: {
  request: NeedRequest;
  onOpenAbc?: (request: NeedRequest) => void;
}) {
  const card = QUICK_NEED_CARDS.find((item) => item.id === request.cardId);
  return (
    <article
      className="need-request-done-row"
      style={card ? { borderLeftColor: card.accentColor } : undefined}
    >
      <div className="need-request-done-row__info">
        <span
          className="need-request-done-row__icon"
          style={{ background: card?.softBg ?? '#f1f5f9' }}
        >
          <QuickNeedIllustration cardId={request.cardId} size={22} />
        </span>
        <div className="need-request-done-row__text">
          <div className="need-request-done-row__top">
            <strong style={{ color: card?.accentColor ?? 'var(--text-primary)' }}>
              {card?.label}
            </strong>
            <span className="need-request-done-row__meta">
              {request.context} · Gửi {formatShortTime(request.createdAt)}
              {request.supportedAt ? ` · Đã hỗ trợ ${formatShortTime(request.supportedAt)}` : ''}
            </span>
          </div>
          {request.result ? <p className="need-request-done-row__note">{request.result}</p> : null}
        </div>
      </div>

      {onOpenAbc ? (
        <Button variant="secondary" onClick={() => onOpenAbc(request)}>
          <NotebookPen size={14} aria-hidden="true" />
          Mở nhật ký ABC
        </Button>
      ) : null}
    </article>
  );
}

/**
 * Displays quick-need requests sent from Child Mode on Parent Mode home.
 * Renders nothing when there are no requests so the parent home stays clutter-free.
 */
export function NeedRequestsSection({
  requests,
  onSupport,
  onOpenAbc,
  onDraftResult,
}: NeedRequestsSectionProps) {
  if (requests.length === 0) {
    return null;
  }

  const pending = requests.filter((request) => !request.supportedAt);
  const supported = requests.filter((request) => request.supportedAt);

  return (
    <section aria-label="Con vừa cần hỗ trợ">
      <Card
        className={`need-requests-card ${pending.length > 0 ? 'need-requests-card--active' : 'need-requests-card--compact'}`}
      >
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            <HandHeart
              size={19}
              color={pending.length > 0 ? '#b45309' : '#059669'}
              aria-hidden="true"
            />
            <h2 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Con vừa cần hỗ trợ</h2>
          </div>
          {pending.length > 0 ? (
            <Badge tone="warning">{pending.length} yêu cầu chờ bố mẹ hỗ trợ</Badge>
          ) : (
            <Badge tone="success">Đã hỗ trợ hết các yêu cầu</Badge>
          )}
        </div>

        {pending.length > 0 ? (
          <div className="need-requests-pending-grid">
            {pending.map((request) => (
              <PendingRequestCard
                key={request.id}
                request={request}
                onSupport={onSupport}
                onOpenAbc={onOpenAbc}
                onDraftResult={onDraftResult}
              />
            ))}
          </div>
        ) : null}

        {supported.length > 0 ? (
          <details className="need-requests-history">
            <summary className="need-requests-history__summary">
              <span>Đã hỗ trợ ({supported.length})</span>
              <span className="need-requests-history__hint">
                {onOpenAbc ? 'Bấm để xem hoặc mở nhật ký ABC' : 'Bấm để xem lịch sử hỗ trợ'}
              </span>
            </summary>
            <div className="need-requests-history-scroll">
              {supported.map((request) => (
                <SupportedRequestRow key={request.id} request={request} onOpenAbc={onOpenAbc} />
              ))}
            </div>
          </details>
        ) : null}
      </Card>
    </section>
  );
}
